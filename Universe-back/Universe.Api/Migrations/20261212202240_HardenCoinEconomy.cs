using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Universe.Api.Migrations
{
    /// <inheritdoc />
    public partial class HardenCoinEconomy : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddCheckConstraint(
                name: "CK_Users_CoinsBalance_NonNegative",
                table: "Users",
                sql: "\"CoinsBalance\" >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Users_TotalCoinsEarned_NonNegative",
                table: "Users",
                sql: "\"TotalCoinsEarned\" >= 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_Users_CoinsBalance_NonNegative",
                table: "Users");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Users_TotalCoinsEarned_NonNegative",
                table: "Users");
        }
    }
}
