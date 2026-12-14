namespace Universe.Api.Services;

public sealed class EventsRewardWorker(
    IServiceScopeFactory scopes, ILogger<EventsRewardWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(1));
        do
        {
            try
            {
                await using var scope = scopes.CreateAsyncScope();
                await scope.ServiceProvider.GetRequiredService<EventsService>()
                    .GrantCompletedEventRewardsAsync(stoppingToken);
            }
            catch (Exception exception) when (!stoppingToken.IsCancellationRequested)
            {
                logger.LogError(exception, "Could not grant completed event rewards.");
            }
        } while (await timer.WaitForNextTickAsync(stoppingToken));
    }
}
