/**
 * User-facing copy for every error code the app can receive (§29 + client codes).
 * OWNER: Role 3. Roles 1 and 4 add copy here rather than writing strings in a screen.
 *
 * House rules: say what happened, say what to do, don't apologise, don't blame.
 */
export const ERROR_MESSAGES: Record<string, { title: string; detail: string }> = {
  INVALID_LOCATION: {
    title: 'You are too far from the centre',
    detail: 'Q-Sense only counts readings taken at the centre. Move closer and try again.',
  },
  INVALID_TOKEN: {
    title: 'Those token numbers do not line up',
    detail: 'Check the board above the counter and your slip, then re-enter both numbers.',
  },
  CENTRE_NOT_FOUND: {
    title: 'Centre not found',
    detail: 'This centre is no longer listed. Go back and pick another one.',
  },
  SERVICE_NOT_FOUND: {
    title: 'Service not found',
    detail: 'This centre does not offer that service. Go back and pick another one.',
  },
  NO_QUEUE_DATA: {
    title: 'No readings yet today',
    detail: 'Nobody has reported a token here yet. Be the first — submit what you can see.',
  },
  INSUFFICIENT_DATA: {
    title: 'Not enough readings to estimate',
    detail: 'Q-Sense needs a few more reports from this counter before it can give a wait.',
  },
  INTERNAL_ERROR: {
    title: 'The server hit a problem',
    detail: 'Try again in a moment.',
  },
  NETWORK_ERROR: {
    title: 'No connection to Q-Sense',
    detail: 'Check your mobile data or Wi-Fi, then retry.',
  },
  TIMEOUT: {
    title: 'The server took too long',
    detail: 'The connection is slow right now. Retry when you have a better signal.',
  },
  BAD_RESPONSE: {
    title: 'Unexpected reply from the server',
    detail: 'Retry, and tell the team if it keeps happening.',
  },
};

export const messageForCode = (code: string, fallback?: string) =>
  ERROR_MESSAGES[code] ?? {
    title: 'Something went wrong',
    detail: fallback ?? 'Retry, and tell the team if it keeps happening.',
  };
