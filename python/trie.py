class Trie:  #@1
    # TrieNode: next (letter -> child TrieNode), end (bool)
    def __init__(self):
        self.root = TrieNode()  #@3

    def insert(self, word: str) -> None:  #@5
        node = self.root  #@6
        for c in word:  #@7
            if c not in node.next:  #@9
                node.next[c] = TrieNode()  #@10
            node = node.next[c]  #@11
        node.end = True  #@13

    def search(self, word: str) -> bool:  #@16
        node = self.walk(word)  #@17
        return node is not None and node.end  #@18

    def starts_with(self, prefix: str) -> bool:  #@21
        return self.walk(prefix) is not None  #@22

    def walk(self, s: str) -> "TrieNode | None":  #@25
        node = self.root  #@26
        for c in s:  #@27
            node = node.next.get(c)  #@28
            if node is None:  #@29
                return None  #@29
        return node  #@31

# ---- tests (not shown in the app) ----
class TrieNode:
    def __init__(self):
        self.next = {}      # letter -> child TrieNode
        self.end = False    # True when a stored word ends here


def _run(words, query):
    t = Trie()
    for w in words:
        t.insert(w)
    return t.search(query), t.starts_with(query)


assert _run(["app", "apple", "bat", "bad"], "app") == (True, True)
assert _run(["app", "apple", "bat", "bad"], "ba") == (False, True)
assert _run(["app", "apple", "bat", "bad"], "cat") == (False, False)
assert _run(["dog", "cat", "sun"], "dot") == (False, False)
assert _run([], "a") == (False, False)
assert _run(["a"], "") == (False, True)
assert _run(["apple"], "apples") == (False, False)
