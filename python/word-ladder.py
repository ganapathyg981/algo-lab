from collections import deque


def ladder_length(begin: str, end: str, word_list: list[str]) -> int:  #@1,2
    words = set(word_list)  #@3
    if end not in words:  #@4
        return 0  #@4
    queue = deque()  #@5
    queue.append(begin)  #@6
    words.discard(begin)  #@7
    level = 1  #@8
    while queue:  #@9
        size = len(queue)  #@10
        for k in range(size):  #@11
            word = queue.popleft()  #@12
            if word == end:  #@13
                return level  #@13
            cs = list(word)  #@14
            for i in range(len(cs)):  #@15
                old = cs[i]  #@16
                for c in "abcdefghijklmnopqrstuvwxyz":  #@17
                    cs[i] = c  #@18
                    nxt = "".join(cs)  #@19
                    if nxt in words:  #@20
                        words.remove(nxt)  #@20
                        queue.append(nxt)  #@20
                cs[i] = old  #@22
        level += 1  #@25
    return 0  #@27

# ---- tests (not shown in the app) ----
assert ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]) == 5
assert ladder_length("cat", "dog", ["cot", "cab", "cog", "dog"]) == 4
assert ladder_length("hit", "cog", ["hot", "dot", "cog"]) == 0
assert ladder_length("hit", "cog", ["hot", "dot", "dog", "lot", "log"]) == 0
assert ladder_length("a", "c", ["a", "b", "c"]) == 2
assert ladder_length("ab", "ab", ["ab"]) == 1
