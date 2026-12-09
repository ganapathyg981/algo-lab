res: list[str] = []  #@1


def find_words(board: list[list[str]], words: list[str]) -> list[str]:  #@3
    # a TrieNode has: next (letter -> child TrieNode), word (str or None)
    root = TrieNode()  #@5
    for w in words:  #@6
        node = root  #@7
        for c in w:  #@8
            if c not in node.next:  #@9
                node.next[c] = TrieNode()  #@10
            node = node.next[c]  #@11
        node.word = w  #@13
    for r in range(len(board)):  #@15
        for c in range(len(board[0])):  #@16
            dfs(board, r, c, root)  #@17
    return res  #@18


def dfs(board: list[list[str]], r: int, c: int, node: "TrieNode") -> None:  #@21
    if r < 0 or c < 0 or r == len(board) or c == len(board[0]):  #@22,23
        return  #@23
    ch = board[r][c]  #@24
    if ch == "#" or ch not in node.next:  #@25
        return  #@25
    node = node.next[ch]  #@26
    if node.word is not None:  #@27
        res.append(node.word)  #@28
        node.word = None   # report each word once  #@29
    board[r][c] = "#"      # mark: in use on this path  #@31
    dfs(board, r + 1, c, node)  #@32
    dfs(board, r - 1, c, node)  #@33
    dfs(board, r, c + 1, node)  #@34
    dfs(board, r, c - 1, node)  #@35
    board[r][c] = ch       # un-mark: backtrack  #@36

# ---- tests (not shown in the app) ----
class TrieNode:
    def __init__(self):
        self.next = {}      # letter -> child TrieNode
        self.word = None    # the whole word, stored where it ends


def _run(rows, words):
    res.clear()   # res is shared, like the Java field: start each test empty
    board = [list(row) for row in rows]
    found = list(find_words(board, words))
    assert board == [list(row) for row in rows]   # every mark was undone
    return found


assert _run(["oaan", "etae", "ihkr"], ["oath", "eat", "oak"]) == ["oath", "eat"]
assert _run(["cat", "xrs"], ["cat", "cats", "car"]) == ["car", "cat", "cats"]
assert _run(["ab"], ["ab", "aba"]) == ["ab"]
assert _run(["ab", "cd"], ["ad", "dab"]) == []
assert _run(["a"], ["a", "aa"]) == ["a"]
assert _run(["ab", "cd"], []) == []

import random


def _can_trace(board, word):
    def go(r, c, k, used):
        if board[r][c] != word[k] or (r, c) in used:
            return False
        if k == len(word) - 1:
            return True
        used = used | {(r, c)}
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < len(board) and 0 <= nc < len(board[0]) and go(nr, nc, k + 1, used):
                return True
        return False
    return any(go(r, c, 0, frozenset()) for r in range(len(board)) for c in range(len(board[0])))


for _ in range(150):
    rows = ["".join(random.choice("abc") for _ in range(3)) for _ in range(random.randint(1, 3))]
    words = list({"".join(random.choice("abc") for _ in range(random.randint(1, 4)))
                  for _ in range(5)})
    want = sorted(w for w in words if _can_trace([list(x) for x in rows], w))
    assert sorted(_run(rows, words)) == want
