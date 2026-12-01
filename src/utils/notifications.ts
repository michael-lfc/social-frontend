import type { AppNotification } from '../types/api';
import { getReaction } from './reactions';

// The sentence that follows the person's name, e.g. "reacted ❤️ to your post"
export function describeNotification(notification: AppNotification): string {
  switch (notification.type) {
    case 'POST_REACTION': {
      const reaction = notification.reactionType
        ? getReaction(notification.reactionType)
        : null;
      return `reacted ${reaction ? `${reaction.emoji} ` : ''}to your post`;
    }
    case 'POST_COMMENT':
      return 'commented on your post';
    case 'COMMENT_REPLY':
      return 'replied to your comment';
  }
}