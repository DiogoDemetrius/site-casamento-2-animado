import { ContributionModel } from '../models/contribution.model.js';
import { MessageModel } from '../models/message.model.js';
import { RsvpModel } from '../models/rsvp.model.js';

export const DashboardService = {
  async summary() {
    const [contributions, rsvps, messages] = await Promise.all([
      ContributionModel.summary(),
      RsvpModel.summary(),
      MessageModel.summary(),
    ]);

    return {
      gifts: {
        confirmedAmount: contributions.confirmedCents / 100,
        pendingAmount: contributions.pendingCents / 100,
        confirmedCount: contributions.confirmedCount,
        pendingCount: contributions.pendingCount,
        giftsChosen: contributions.giftsChosen,
      },
      rsvp: {
        guests: rsvps.adults + rsvps.children,
        adults: rsvps.adults,
        children: rsvps.children,
        attendingResponses: rsvps.attendingResponses,
        declined: rsvps.declined,
        withDietary: rsvps.withDietary,
      },
      messages: { total: messages.total, unread: messages.unread },
    };
  },
};
