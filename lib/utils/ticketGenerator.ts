/**
 * Generate a unique ticket ID in the format GMS-XXXX
 * @param lastTicketNumber - The last ticket number used
 * @returns A new ticket ID
 */
export function generateTicketId(lastTicketNumber: number = 0): string {
  const nextNumber = lastTicketNumber + 1;
  const paddedNumber = nextNumber.toString().padStart(4, '0');
  return `GMS-${paddedNumber}`;
}

/**
 * Extract ticket number from ticket ID
 * @param ticketId - Ticket ID in format GMS-XXXX
 * @returns The numeric part of the ticket ID
 */
export function extractTicketNumber(ticketId: string): number {
  const match = ticketId.match(/GMS-(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}
