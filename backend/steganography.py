def encode_hidden_text(visible_text: str, hidden_text: str) -> str:
    """
    Encodes hidden text into visible text using Zero-Width Space characters.
    \u200B = 0
    \u200C = 1
    """
    binary_hidden = ''.join(format(ord(c), '08b') for c in hidden_text)
    
    # Use zero-width characters to represent bits
    # \u200B (Zero Width Space) for '0'
    # \u200C (Zero Width Non-Joiner) for '1'
    encoded_hidden = ''.join('\u200B' if b == '0' else '\u200C' for b in binary_hidden)
    
    # Append the hidden data to the end of the first paragraph or the end of text
    # We append a 'start marker' (e.g., three \u200D characters)
    start_marker = '\u200D\u200D\u200D'
    return visible_text + start_marker + encoded_hidden

def decode_hidden_text(encoded_text: str) -> str:
    """
    Extracts and decodes hidden text from a string containing Zero-Width characters.
    """
    start_marker = '\u200D\u200D\u200D'
    if start_marker not in encoded_text:
        return ""
    
    _, payload = encoded_text.split(start_marker, 1)
    
    # Convert back to binary string
    binary_str = ''.join('0' if c == '\u200B' else '1' for c in payload if c in ['\u200B', '\u200C'])
    
    # Convert binary to characters
    chars = [chr(int(binary_str[i:i+8], 2)) for i in range(0, len(binary_str), 8)]
    return ''.join(chars)
