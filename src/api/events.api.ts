import { ApiClient } from './api-client';
import type { EventCard, EventDetail, PageOf, SeatMap, Show } from './types';

export class EventsApi extends ApiClient {
  search(query: Record<string, string | number> = {}) {
    return this.send<PageOf<EventCard>>('GET', '/events', { query });
  }

  detail(eventId: string) {
    return this.send<EventDetail>('GET', `/events/${eventId}`);
  }

  seatMap(showId: string) {
    return this.send<SeatMap>('GET', `/shows/${showId}/seats`);
  }

  /** The next show of a sample event that still has seats. For test setup. */
  async nextShow(eventTitle: string): Promise<Show> {
    const event = (await this.search({ q: eventTitle })).data().items.find((e) => e.title === eventTitle);
    const show = event && (await this.detail(event.id)).data().shows.find((s) => !s.soldOut);
    if (!show) {
      throw new Error(`"${eventTitle}" has no show with free seats. Reset the app's data and try again.`);
    }
    return show;
  }
}
