def find_repeated_dna_sequences(s: str) -> list[str]:  #@1
    seen = set()  #@2
    res = set()  #@3
    for l in range(len(s) - 10 + 1):  #@4
        cur = s[l:l + 10]  #@5
        if cur in seen:  #@6
            res.add(cur)  #@7
        else:  #@8
            seen.add(cur)  #@9
    return list(res)  #@12

# ---- tests (not shown in the app) ----
import random

assert find_repeated_dna_sequences("ACGACGACGACGAT") == ["ACGACGACGA"]
assert find_repeated_dna_sequences("AAAAAAAAAAAAA") == ["AAAAAAAAAA"]
assert sorted(find_repeated_dna_sequences("ACGACGACGACGAC")) == ["ACGACGACGA", "CGACGACGAC"]
assert find_repeated_dna_sequences("ACGTACGT") == []
assert find_repeated_dna_sequences("") == []
random.seed(20)
for _ in range(200):
    s = "".join(random.choice("AC") for _ in range(random.randint(0, 40)))
    subs = [s[i:i + 10] for i in range(len(s) - 9)]
    want = sorted({x for x in subs if subs.count(x) > 1})
    assert sorted(find_repeated_dna_sequences(s)) == want
