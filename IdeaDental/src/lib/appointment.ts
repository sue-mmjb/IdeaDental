/**
 * Opens the appointment panel from code (AppointmentPanel.tsx listens). Ordinary buttons do not
 * need this: they carry data-appointment. `message` is the text message to start from, for someone
 * who has picked treatments; without it the panel uses its usual one.
 */
export const OPEN_APPOINTMENT = "idea-dental:appointment";

export function openAppointment(message?: string) {
  window.dispatchEvent(new CustomEvent<string | undefined>(OPEN_APPOINTMENT, { detail: message }));
}
