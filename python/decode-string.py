def decode_string(s: str) -> str:  #@1
    counts = []  #@2
    texts = []  #@3
    cur = []  # the letters written so far; joined into one string at the end  #@4
    k = 0  #@5
    for c in s:  #@6
        if c.isdigit():  #@7
            k = k * 10 + int(c)  #@8
        elif c == "[":  #@9
            counts.append(k)  #@10
            texts.append(cur)  #@11
            cur = []  #@12
            k = 0  #@13
        elif c == "]":  #@14
            times = counts.pop()  #@15
            before = texts.pop()  #@16
            before.extend(cur * times)  #@17
            cur = before  #@18
        else:  #@19
            cur.append(c)  #@20
    return "".join(cur)  #@23

# ---- tests (not shown in the app) ----
assert decode_string("3[a2[c]]") == "accaccacc"
assert decode_string("2[abc]3[cd]ef") == "abcabccdcdcdef"
assert decode_string("12[z]") == "z" * 12
assert decode_string("abc") == "abc"
assert decode_string("") == ""
assert decode_string("a0[b]c") == "ac"


def _brute(s):
    """Expand the innermost group again and again, with a regular expression."""
    import re
    inner = re.compile(r"(\d+)\[([a-z]*)\]")
    while True:
        s, n = inner.subn(lambda m: m.group(2) * int(m.group(1)), s)
        if n == 0:
            return s


import random
random.seed(3)


def _gen(depth):
    out = []
    for _ in range(random.randint(0, 3)):
        if depth < 3 and random.random() < 0.45:
            out.append(str(random.randint(0, 11)) + "[" + _gen(depth + 1) + "]")
        else:
            out.append(random.choice("abc"))
    return "".join(out)


for _ in range(3000):
    enc = _gen(0)
    assert decode_string(enc) == _brute(enc), enc
