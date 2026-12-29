const firstName = (lead) => lead.name.trim().split(/\s+/)[0]
const tripDate = (lead) => lead.travel_date ? ` on ${lead.travel_date}` : ''
const message = (lead, ...paragraphs) => [`Hello ${firstName(lead)},`, ...paragraphs, 'Kind regards,\nInfinity Tours and Travel Agency'].join('\n\n')

// Starting points for staff. Every message can be edited before it is sent.
export const replyTemplates = [
  {
    key: 'received', label: 'Enquiry received', subject: 'Your trip enquiry',
    body: (lead) => message(lead, `Thank you for your enquiry about ${lead.destination}${tripDate(lead)}. We have received it and are looking at the options for you.`, 'Is there anything else you would like us to consider before we prepare a quotation?'),
  },
  {
    key: 'details', label: 'Ask for details', subject: 'A few details for your trip',
    body: (lead) => message(lead, `Thank you for your enquiry about ${lead.destination}. To prepare your quotation, please could you tell us:`, '- Your travel dates, or the month you prefer\n- The number of adults and children, with the children’s ages\n- The type of accommodation you would like\n- Your approximate budget'),
  },
  {
    key: 'quotation', label: 'Send quotation', subject: 'Your trip quotation',
    body: (lead) => message(lead, `Here is the quotation for your trip to ${lead.destination}${tripDate(lead)}:`, '[Add the price, what is included and how long the quotation is valid]', 'Please let us know if you would like any changes.'),
  },
  {
    key: 'follow-up', label: 'Follow up', subject: 'Following up on your trip enquiry',
    body: (lead) => message(lead, `We are following up on your enquiry about ${lead.destination}. Are you still planning this trip?`, 'We are happy to answer questions or adjust the plan.'),
  },
  {
    key: 'review', label: 'Ask for a review', subject: 'How was your trip?',
    body: (lead) => message(lead, `Thank you for travelling with us. We hope you enjoyed ${lead.destination}.`, `If you have a few minutes, we would be grateful for an honest review: ${window.location.origin}/#write-review`),
  },
  { key: 'blank', label: 'Blank message', subject: 'Your trip enquiry', body: (lead) => message(lead, '') },
]

// The enquiry form saves numbers as "+254 0712 345 678". WhatsApp needs 254712345678.
export function whatsappDigits(phone) {
  const [, code = '', rest] = phone.trim().match(/^(\+[\d-]+)\s+(.*)$/) || [null, '', phone]
  const local = rest.replace(/\D/g, '')
  if (code) return code.replace(/\D/g, '') + local.replace(/^0+/, '')
  if (phone.trim().startsWith('+')) return local
  return local.startsWith('0') ? `254${local.slice(1)}` : local
}

export const whatsappLink = (lead, text) => `https://wa.me/${whatsappDigits(lead.phone)}?text=${encodeURIComponent(text)}`
export const emailLink = (lead, subject, text) => `mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replaceAll('\n', '\r\n'))}`
