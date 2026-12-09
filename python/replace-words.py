# TrieNode: next (letter -> child TrieNode), end (bool)
def replace_words(dictionary: list[str], sentence: str) -> str:  #@2,3
    trie = TrieNode()  #@4
    for root in dictionary:  #@5
        node = trie  #@6
        for c in root:  #@7
            if c not in node.next:  #@8
                node.next[c] = TrieNode()  #@9
            node = node.next[c]  #@10
        node.end = True  #@12
    out = ""  #@14
    for word in sentence.split(" "):  #@15
        if len(out) > 0:  #@16
            out += " "  #@16
        out += shortest_root(trie, word)  #@17
    return out  #@19


def shortest_root(trie: "TrieNode", word: str) -> str:  #@22
    node = trie  #@23
    for i in range(len(word)):  #@24
        node = node.next.get(word[i])  #@25
        if node is None:  #@26
            return word  #@26
        if node.end:  #@27
            return word[:i + 1]  #@27
    return word  #@29

# ---- tests (not shown in the app) ----
class TrieNode:
    def __init__(self):
        self.next = {}      # letter -> child TrieNode
        self.end = False    # True when a stored word ends here


def _run(dictionary, words):
    return replace_words(dictionary, " ".join(words))


_words = ["the", "cattle", "was", "rattled", "by", "the", "battery"]
assert _run(["cat", "bat", "rat"], _words) == "the cat was rat by the bat"
assert _run(["cat", "ca", "bat"], ["cattle", "battle", "catch"]) == "ca bat ca"
assert _run(["dog", "cart"], ["the", "car", "do", "cat"]) == "the car do cat"
assert _run(["a", "b"], ["apple", "banana", "cherry", "a"]) == "a b cherry a"
assert replace_words([], "hello world") == "hello world"
assert replace_words(["hello"], "hello") == "hello"

import random

for _ in range(200):
    dic = ["".join(random.choice("ab") for _ in range(random.randint(1, 3)))
           for _ in range(random.randint(0, 4))]
    ws = ["".join(random.choice("ab") for _ in range(random.randint(1, 5)))
          for _ in range(random.randint(1, 5))]
    want = []
    for w in ws:
        roots = [w[:n] for n in range(1, len(w) + 1) if w[:n] in dic]
        want.append(roots[0] if roots else w)
    assert _run(dic, ws) == " ".join(want)
