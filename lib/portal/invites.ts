/** Tells Felipe whether the invite email really went out, so nobody waits for one that didn't. */
export const inviteNote = (sent: boolean, email: string) =>
  sent ? `Invite emailed to ${email}.` : `The invite email to ${email} could not be sent. Copy the message above and send it yourself.`
