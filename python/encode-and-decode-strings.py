def encode(strs: list[str]) -> str:  #@1
    sb = []  # pieces, joined at the end  #@2
    for s in strs:  #@3
        sb.append(str(len(s)) + "#" + s)  #@4
    return "".join(sb)  #@6


def decode(text: str) -> list[str]:  #@9
    res = []  #@10
    i = 0  #@11
    while i < len(text):  #@12
        j = i  #@13
        while text[j] != "#":  #@14
            j += 1  #@14
        length = int(text[i:j])  #@15
        res.append(text[j + 1:j + 1 + length])  #@16
        i = j + 1 + length  #@17
    return res  #@19

# ---- tests (not shown in the app) ----
assert encode(["neet", "co", "de"]) == "4#neet2#co2#de"
assert decode("4#neet2#co2#de") == ["neet", "co", "de"]
assert encode(["a#b", "#", "4#x"]) == "3#a#b1##3#4#x"
assert decode("3#a#b1##3#4#x") == ["a#b", "#", "4#x"]
assert encode(["", "hi", "", "ok"]) == "0#2#hi0#2#ok"
assert decode("0#2#hi0#2#ok") == ["", "hi", "", "ok"]
assert encode(["algorithms"]) == "10#algorithms"
assert decode("10#algorithms") == ["algorithms"]
assert encode([]) == ""
assert decode("") == []
assert decode(encode([""])) == [""]

import random

random.seed(29)
for _ in range(300):
    ss = ["".join(random.choice("ab#12 ") for _ in range(random.randint(0, 12)))
          for _ in range(random.randint(0, 6))]
    assert decode(encode(ss)) == ss, ss
