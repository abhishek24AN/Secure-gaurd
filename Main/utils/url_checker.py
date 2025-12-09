import validators
import requests
from urllib.parse import urlparse


def check_url(url: str) -> dict:
    result = {'url': url, 'valid': validators.url(url)}

    # if URL is invalid
    if not result['valid']:
        result['verdict'] = 'invalid'
        return result

    parsed = urlparse(url)

    # heuristic checks
    if len(parsed.netloc) > 100:
        result['suspicious'] = True
        result['verdict'] = 'suspicious'
    else:
        result['suspicious'] = False
        result['verdict'] = 'safe'

    # optional: integrate VirusTotal / Google Safe Browsing (requires API key)
    return result
