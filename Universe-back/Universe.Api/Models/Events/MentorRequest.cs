using Universe.Api.Models.Users;

namespace Universe.Api.Models.Events;

public class MentorRequest
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UniversityId { get; set; }
    public Guid AuthorId { get; set; }
    public User Author { get; set; } = null!;
    public Guid? HelperId { get; set; }
    public User? Helper { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public class MentorMessage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid MentorRequestId { get; set; }
    public Guid AuthorId { get; set; }
    public User Author { get; set; } = null!;
    public string Text { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
