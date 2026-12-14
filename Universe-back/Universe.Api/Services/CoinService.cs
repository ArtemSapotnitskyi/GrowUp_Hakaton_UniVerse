using Microsoft.EntityFrameworkCore;
using Universe.Api.Data;
using Universe.Api.Models.Economy;
using Universe.Api.Models.Users;
using Universe.Api.Services.Interfaces;

namespace Universe.Api.Services;

public class CoinService : ICoinService
{
    private readonly UniverseDbContext _db;

    public CoinService(UniverseDbContext db)
    {
        _db = db;
    }

    public async Task<int> AddCoinsAsync(
        Guid userId,
        int amount,
        string reason,
        string sourceModule,
        CancellationToken ct = default)
    {
        if (amount <= 0)
            throw new ArgumentException("Amount must be greater than 0.", nameof(amount));

        var cleanReason = NormalizeRequired(reason, nameof(reason));
        var cleanSource = NormalizeRequired(sourceModule, nameof(sourceModule));

        var ownsTransaction = _db.Database.CurrentTransaction is null;
        await using var transaction = ownsTransaction
            ? await _db.Database.BeginTransactionAsync(ct)
            : null;

        var updatedRows = await _db.Users
            .Where(u => u.Id == userId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(u => u.CoinsBalance, u => u.CoinsBalance + amount)
                .SetProperty(u => u.TotalCoinsEarned, u => u.TotalCoinsEarned + amount), ct);

        if (updatedRows == 0)
            throw new KeyNotFoundException("User not found.");

        _db.CoinTransactions.Add(new CoinTransaction
        {
            UserId = userId,
            Amount = amount,
            Reason = cleanReason,
            SourceModule = cleanSource
        });

        await _db.SaveChangesAsync(ct);

        var balances = await _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => new { u.CoinsBalance, u.TotalCoinsEarned })
            .FirstAsync(ct);

        SyncTrackedUser(userId, balances.CoinsBalance, balances.TotalCoinsEarned);

        if (transaction is not null)
            await transaction.CommitAsync(ct);

        return balances.CoinsBalance;
    }

    public async Task<(bool Success, int NewBalance, string? Error)> SpendCoinsAsync(
        Guid userId,
        int amount,
        string reason,
        string sourceModule,
        CancellationToken ct = default)
    {
        if (amount <= 0)
            return (false, 0, "Amount must be greater than 0.");

        if (string.IsNullOrWhiteSpace(reason) || string.IsNullOrWhiteSpace(sourceModule))
            return (false, 0, "Transaction reason and source module are required.");

        var cleanReason = reason.Trim();
        var cleanSource = sourceModule.Trim();

        var ownsTransaction = _db.Database.CurrentTransaction is null;
        await using var transaction = ownsTransaction
            ? await _db.Database.BeginTransactionAsync(ct)
            : null;

        var updatedRows = await _db.Users
            .Where(u => u.Id == userId && u.CoinsBalance >= amount)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(u => u.CoinsBalance, u => u.CoinsBalance - amount), ct);

        if (updatedRows == 0)
        {
            var currentBalance = await _db.Users
                .AsNoTracking()
                .Where(u => u.Id == userId)
                .Select(u => (int?)u.CoinsBalance)
                .FirstOrDefaultAsync(ct);

            if (currentBalance is null)
                return (false, 0, "User not found.");

            return (false, currentBalance.Value, "Insufficient coins balance.");
        }

        _db.CoinTransactions.Add(new CoinTransaction
        {
            UserId = userId,
            Amount = -amount,
            Reason = cleanReason,
            SourceModule = cleanSource
        });

        await _db.SaveChangesAsync(ct);

        var newBalance = await _db.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => u.CoinsBalance)
            .FirstAsync(ct);

        SyncTrackedUser(userId, newBalance);

        if (transaction is not null)
            await transaction.CommitAsync(ct);

        return (true, newBalance, null);
    }

    private void SyncTrackedUser(Guid userId, int newBalance, int? newTotalEarned = null)
    {
        var tracked = _db.ChangeTracker
            .Entries<User>()
            .FirstOrDefault(e => e.Entity.Id == userId);

        if (tracked is null) return;

        tracked.Entity.CoinsBalance = newBalance;
        tracked.Property(u => u.CoinsBalance).IsModified = false;

        if (newTotalEarned.HasValue)
        {
            tracked.Entity.TotalCoinsEarned = newTotalEarned.Value;
            tracked.Property(u => u.TotalCoinsEarned).IsModified = false;
        }
    }

    private static string NormalizeRequired(string value, string paramName)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException($"{paramName} is required.", paramName);

        return value.Trim();
    }
}