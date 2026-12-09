class WordDictionary:  #@1
    # TrieNode: next (letter -> child TrieNode), end (bool)
    def __init__(self):
        self.root = TrieNode()  #@3

    def add_word(self, word: str) -> None:  #@5
        node = self.root  #@6
        for c in word:  #@7
            if c not in node.next:  #@9
                node.next[c] = TrieNode()  #@10
            node = node.next[c]  #@11
        node.end = True  #@13

    def search(self, word: str) -> bool:  #@16
        return self.dfs(word, 0, self.root)  #@17

    def dfs(self, word: str, i: int, node: "TrieNode") -> bool:  #@20
        if i == len(word):  #@21
            return node.end  #@21
        c = word[i]  #@22
        if c == ".":  #@23
            for _, child in sorted(node.next.items()):  #@24
                if self.dfs(word, i + 1, child):  #@25
                    return True  #@26
            return False  #@27
        child = node.next.get(c)  #@29
        return child is not None and self.dfs(word, i + 1, child)  #@30

# ---- tests (not shown in the app) ----
class TrieNode:
    def __init__(self):
        self.next = {}      # letter -> child TrieNode
        self.end = False    # True when a stored word ends here


def _run(words, searches):
    d = WordDictionary()
    for w in words:
        d.add_word(w)
    return [d.search(s) for s in searches.split(",")]


assert _run(["bad", "dad", "mad"], "pad,bad,.ad,b..") == [False, True, True, True]
assert _run(["cat", "car", "dog"], "c.t,..g,do") == [True, True, False]
assert _run(["a", "ab"], ".,..,...") == [True, True, False]
assert _run(["hat", "hit", "hot"], "h.t,h.d") == [True, False]
assert WordDictionary().search("a") is False
assert WordDictionary().search(".") is False

import random
import re

for _ in range(200):
    words = ["".join(random.choice("abc") for _ in range(random.randint(1, 4)))
             for _ in range(random.randint(0, 5))]
    d = WordDictionary()
    for w in words:
        d.add_word(w)
    pat = "".join(random.choice("abc.") for _ in range(random.randint(1, 4)))
    assert d.search(pat) == any(re.fullmatch(pat, w) for w in words)
