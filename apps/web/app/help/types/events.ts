declare module '@adonisjs/core/types' {
  interface EventsList {
    'help:person_wrote': { conversationUuid: string }
    'help:helper_wrote': { conversationUuid: string; pushToken: string | null }
  }
}

export {}
