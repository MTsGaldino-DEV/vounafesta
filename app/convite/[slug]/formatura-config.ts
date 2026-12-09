// Custom graduation invitation for one client. Kept apart from the layout so the
// .ics route can use it without pulling in React components and styles.
export const formaturaSlug = '301f79c4-05a7-4877-bd71-01e8b20657ca';

// Name of the event saved in the guest's calendar (Google and .ics).
const formaturaCalendarTitle = 'Baile de Formatura - Marina';

export function calendarInvitation<T extends { title: string }>(slug: string, invitation: T): T {
  return slug === formaturaSlug ? { ...invitation, title: formaturaCalendarTitle } : invitation;
}
