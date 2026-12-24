declare module '@adonisjs/core/types' {
  interface EventsList {
    'friends:request_sent': { requesterName: string; addresseeUuid: string }
    'friends:request_accepted': { accepterName: string; requesterUuid: string }
    'friends:support_asked': { name: string; friendUuids: string[] }
    'friends:user_reported': { reporterName: string; reportedName: string; reportedUuid: string }
    'friends:support_sent': { senderName: string; recipientUuid: string }
  }
}

export {}
