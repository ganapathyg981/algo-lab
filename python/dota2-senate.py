from collections import deque


def predict_party_victory(senate: str) -> str:  #@1
    n = len(senate)  #@2
    radiant = deque()  #@3
    dire = deque()  #@4
    for i in range(n):  #@5
        if senate[i] == "R":  #@6
            radiant.append(i)  #@6
        else:  #@7
            dire.append(i)  #@7
    while radiant and dire:  #@9
        r = radiant.popleft()  #@10
        d = dire.popleft()  #@11
        if r < d:  #@12
            radiant.append(r + n)  #@12
        else:  #@13
            dire.append(d + n)  #@13
    return "Dire" if not radiant else "Radiant"  #@15

# ---- tests (not shown in the app) ----
assert predict_party_victory("DRRDRDD") == "Dire"
assert predict_party_victory("RD") == "Radiant"
assert predict_party_victory("RDD") == "Dire"
assert predict_party_victory("RRR") == "Radiant"
assert predict_party_victory("D") == "Dire"
assert predict_party_victory("DR") == "Dire"
