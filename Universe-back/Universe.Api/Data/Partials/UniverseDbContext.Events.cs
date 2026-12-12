using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Universe.Api.Models.Events;
using Universe.Api.Models.Universities;
using Universe.Api.Models.Users;

namespace Universe.Api.Data;

public partial class UniverseDbContext
{
    public DbSet<Event> Events => Set<Event>();
    public DbSet<EventParticipant> EventParticipants => Set<EventParticipant>();
    public DbSet<MentorRequest> MentorRequests => Set<MentorRequest>();
    public DbSet<MentorMessage> MentorMessages => Set<MentorMessage>();
}

internal sealed class EventConfiguration : IEntityTypeConfiguration<Event>
{
    public void Configure(EntityTypeBuilder<Event> builder)
    {
        builder.Property(e => e.Category).HasMaxLength(16);
        builder.Property(e => e.Title).HasMaxLength(120);
        builder.Property(e => e.Description).HasMaxLength(2000);
        builder.Property(e => e.Location).HasMaxLength(300);
        builder.HasIndex(e => new { e.UniversityId, e.StartsAt });
        builder.HasOne<University>().WithMany().HasForeignKey(e => e.UniversityId);
    }
}

internal sealed class EventParticipantConfiguration : IEntityTypeConfiguration<EventParticipant>
{
    public void Configure(EntityTypeBuilder<EventParticipant> builder)
    {
        builder.HasKey(p => new { p.EventId, p.UserId });
        builder.HasOne<Event>().WithMany(e => e.Participants).HasForeignKey(p => p.EventId);
        builder.HasOne<User>().WithMany().HasForeignKey(p => p.UserId);
    }
}

internal sealed class MentorRequestConfiguration : IEntityTypeConfiguration<MentorRequest>
{
    public void Configure(EntityTypeBuilder<MentorRequest> builder)
    {
        builder.Property(r => r.Title).HasMaxLength(120);
        builder.Property(r => r.Description).HasMaxLength(2000);
        builder.HasIndex(r => new { r.UniversityId, r.CreatedAt });
        builder.HasOne<University>().WithMany().HasForeignKey(r => r.UniversityId);
        builder.HasOne(r => r.Author).WithMany().HasForeignKey(r => r.AuthorId);
        builder.HasOne(r => r.Helper).WithMany().HasForeignKey(r => r.HelperId).OnDelete(DeleteBehavior.Restrict);
    }
}

internal sealed class MentorMessageConfiguration : IEntityTypeConfiguration<MentorMessage>
{
    public void Configure(EntityTypeBuilder<MentorMessage> builder)
    {
        builder.Property(m => m.Text).HasMaxLength(2000);
        builder.HasIndex(m => new { m.MentorRequestId, m.CreatedAt });
        builder.HasOne<MentorRequest>().WithMany().HasForeignKey(m => m.MentorRequestId);
        builder.HasOne(m => m.Author).WithMany().HasForeignKey(m => m.AuthorId);
    }
}
