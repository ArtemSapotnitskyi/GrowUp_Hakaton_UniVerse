
using Microsoft.EntityFrameworkCore;
using Universe.Api.Models.Announcements;
using Universe.Api.Models.Common;
using Universe.Api.Models.Economy;
using Universe.Api.Models.Leaderboard;
using Universe.Api.Models.Quests;
using Universe.Api.Models.Schedule;
using Universe.Api.Models.Shop;
using Universe.Api.Models.Universities;
using Universe.Api.Models.Users;

namespace Universe.Api.Data;

public partial class UniverseDbContext : DbContext
{
    public UniverseDbContext(DbContextOptions<UniverseDbContext> options) : base(options) { }

    public DbSet<University> Universities => Set<University>();
    public DbSet<User> Users => Set<User>();
    public DbSet<CoinTransaction> CoinTransactions => Set<CoinTransaction>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Announcement> Announcements => Set<Announcement>();
    public DbSet<AnnouncementRead> AnnouncementReads => Set<AnnouncementRead>();
    public DbSet<Quest> Quests => Set<Quest>();
    public DbSet<QuestStep> QuestSteps => Set<QuestStep>();
    public DbSet<UserQuestStepCompletion> UserQuestStepCompletions => Set<UserQuestStepCompletion>();
    public DbSet<UserQuestClaim> UserQuestClaims => Set<UserQuestClaim>();
    public DbSet<Lesson> Lessons => Set<Lesson>();
    public DbSet<LessonCheckIn> LessonCheckIns => Set<LessonCheckIn>();
    public DbSet<LeaderboardProfile> LeaderboardProfiles => Set<LeaderboardProfile>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(UniverseDbContext).Assembly);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
            entity.HasIndex(u => u.Login).IsUnique();
            entity.Property(u => u.Role).HasConversion<string>();

            entity.ToTable(t =>
            {
                t.HasCheckConstraint("CK_Users_CoinsBalance_NonNegative", "\"CoinsBalance\" >= 0");
                t.HasCheckConstraint("CK_Users_TotalCoinsEarned_NonNegative", "\"TotalCoinsEarned\" >= 0");
            });
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.HasIndex(rt => rt.TokenHash).IsUnique();
            entity.HasOne(rt => rt.User)
                .WithMany(u => u.RefreshTokens)
                .HasForeignKey(rt => rt.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Product>(entity =>
        {
            entity.ToTable("Products", t =>
            {
                t.HasCheckConstraint("CK_Products_Price_NonNegative", "\"Price\" >= 0");
            });

            entity.Property(p => p.Title)
                .IsRequired()
                .HasMaxLength(120);

            entity.Property(p => p.Description)
                .IsRequired()
                .HasMaxLength(2000);

            entity.Property(p => p.Category)
                .IsRequired()
                .HasMaxLength(50);

            entity.Property(p => p.Type)
                .IsRequired()
                .HasConversion<string>()
                .HasMaxLength(16);

            entity.Property(p => p.Condition)
                .IsRequired()
                .HasMaxLength(50);

            entity.Property(p => p.Location)
                .IsRequired()
                .HasMaxLength(200);

            entity.Property(p => p.Phone)
                .IsRequired()
                .HasMaxLength(32);

            entity.HasIndex(p => p.SellerId);
            entity.HasIndex(p => p.CreatedAt);
            entity.HasIndex(p => new { p.Category, p.Type, p.CreatedAt });

            entity.HasOne(p => p.Seller)
                .WithMany()
                .HasForeignKey(p => p.SellerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ProductImage>(entity =>
        {
            entity.ToTable("ProductImages", t =>
            {
                t.HasCheckConstraint("CK_ProductImages_DisplayOrder_NonNegative", "\"DisplayOrder\" >= 0");
            });

            entity.Property(i => i.ImageUrl)
                .IsRequired()
                .HasMaxLength(500);

            entity.HasIndex(i => new { i.ProductId, i.DisplayOrder });

            entity.HasOne(i => i.Product)
                .WithMany(p => p.Images)
                .HasForeignKey(i => i.ProductId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Announcement>(entity =>
        {
            entity.Property(a => a.Category).HasConversion<string>();

            entity.HasOne(a => a.University)
                .WithMany()
                .HasForeignKey(a => a.UniversityId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(a => new { a.UniversityId, a.CreatedAt });
        });

        modelBuilder.Entity<AnnouncementRead>(entity =>
        {
            entity.HasKey(r => new { r.UserId, r.AnnouncementId });

            entity.HasOne(r => r.User)
                .WithMany()
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(r => r.Announcement)
                .WithMany(a => a.Reads)
                .HasForeignKey(r => r.AnnouncementId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Quest>(entity =>
        {
            entity.Property(q => q.Category).HasConversion<string>();
            entity.Property(q => q.ActionType).HasConversion<string>();

            entity.HasOne(q => q.University)
                .WithMany()
                .HasForeignKey(q => q.UniversityId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(q => new { q.UniversityId, q.IsActive, q.SortOrder });
        });

        modelBuilder.Entity<QuestStep>(entity =>
        {
            entity.HasOne(s => s.Quest)
                .WithMany(q => q.Steps)
                .HasForeignKey(s => s.QuestId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(s => new { s.QuestId, s.Order });
        });

        modelBuilder.Entity<UserQuestStepCompletion>(entity =>
        {
            entity.HasKey(c => new { c.UserId, c.QuestStepId });

            entity.HasOne(c => c.User)
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(c => c.QuestStep)
                .WithMany(s => s.Completions)
                .HasForeignKey(c => c.QuestStepId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<UserQuestClaim>(entity =>
        {
            entity.HasKey(c => new { c.UserId, c.QuestId });

            entity.HasOne(c => c.User)
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(c => c.Quest)
                .WithMany(q => q.Claims)
                .HasForeignKey(c => c.QuestId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Lesson>(entity =>
        {
            entity.HasOne(l => l.University)
                .WithMany()
                .HasForeignKey(l => l.UniversityId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(l => new { l.UniversityId, l.Date, l.StartTime });
        });

        modelBuilder.Entity<LessonCheckIn>(entity =>
        {
            entity.HasKey(c => new { c.UserId, c.LessonId });

            entity.HasOne(c => c.User)
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(c => c.Lesson)
                .WithMany(l => l.CheckIns)
                .HasForeignKey(c => c.LessonId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<LeaderboardProfile>(entity =>
        {
            entity.HasIndex(p => p.UserId).IsUnique();
            entity.HasIndex(p => new { p.UniversityId, p.NormalizedUserName }).IsUnique();
            entity.HasIndex(p => new { p.UniversityId, p.IsHidden });

            entity.HasOne(p => p.User)
                .WithMany()
                .HasForeignKey(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(p => p.University)
                .WithMany()
                .HasForeignKey(p => p.UniversityId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = DateTime.UtcNow;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
