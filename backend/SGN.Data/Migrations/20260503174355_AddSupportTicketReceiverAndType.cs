using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SGN.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddSupportTicketReceiverAndType : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "ReceiverUserId",
                table: "SupportTickets",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TicketType",
                table: "SupportTickets",
                type: "nvarchar(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_SupportTickets_ReceiverUserId",
                table: "SupportTickets",
                column: "ReceiverUserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_SupportTickets_ReceiverUserId",
                table: "SupportTickets");

            migrationBuilder.DropColumn(
                name: "ReceiverUserId",
                table: "SupportTickets");

            migrationBuilder.DropColumn(
                name: "TicketType",
                table: "SupportTickets");
        }
    }
}
