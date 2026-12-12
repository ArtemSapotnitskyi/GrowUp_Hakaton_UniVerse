namespace Universe.Api.Models.Events;

public class Event
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UniversityId { get; set; }
    public string Category { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public DateTime StartsAt { get; set; }
    public DateTime EndsAt { get; set; }
    public int RewardCoins { get; set; }
    public ICollection<EventParticipant> Participants { get; set; } = new List<EventParticipant>();
}

public class EventParticipant
{
    public Guid EventId { get; set; }
    public Guid UserId { get; set; }
    public bool IsActive { get; set; }
    public DateTime? LastCanceledAt { get; set; }
    public DateTime? RewardGrantedAt { get; set; }
    public int ParticipationVersion { get; set; }
}
