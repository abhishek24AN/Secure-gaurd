# simple heuristic + placeholder ML model
from email import message_from_string


def analyze_email(raw_eml: str) -> dict:
    msg = message_from_string(raw_eml)
    subject = msg.get('Subject', '') or ''
    from_addr = msg.get('From', '') or ''
    body = ''

    if msg.is_multipart():
        for part in msg.walk():
            if part.get_content_type() == 'text/plain':
                body += part.get_payload(decode=True).decode(errors='ignore')
    else:
        body = msg.get_payload(decode=True).decode(errors='ignore')

    score = 0
    reasons = []

    if 'urgent' in subject.lower():
        score += 0.3
        reasons.append('subject contains urgent')

    if 'click here' in body.lower():
        score += 0.3
        reasons.append('suspicious CTA')

    # placeholder: return a 0..1 spam score
    return {
        'score': min(1.0, score),
        'reasons': reasons,
        'from': from_addr
    }
