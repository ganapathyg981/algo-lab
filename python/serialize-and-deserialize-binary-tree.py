def serialize(root: "TreeNode | None") -> str:  #@1
    out = []  #@2
    write(root, out)  #@3
    return ",".join(out)  #@4


def write(node: "TreeNode | None", out: list[str]) -> None:  #@7
    if node is None:  #@8
        out.append("N")  #@8
        return  #@8
    out.append(str(node.val))  #@9
    write(node.left, out)  #@10
    write(node.right, out)  #@11


i = 0   # position of the next token to read  #@14


def deserialize(data: str) -> "TreeNode | None":  #@16
    global i
    tokens = data.split(",")  #@17
    i = 0  #@18
    return read(tokens)  #@19


def read(tokens: list[str]) -> "TreeNode | None":  #@22
    global i
    if tokens[i] == "N":  #@23
        i += 1  #@23
        return None  #@23
    val = int(tokens[i])  #@24
    i += 1  #@24
    node = TreeNode(val)  #@25
    node.left = read(tokens)  #@26
    node.right = read(tokens)  #@27
    return node  #@28

# ---- tests (not shown in the app) ----
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def build(vals):
    """Build a tree from a level-order list (None = no node), LeetCode style."""
    if not vals or vals[0] is None:
        return None
    root = TreeNode(vals[0])
    todo = [root]
    idx = 1
    while todo and idx < len(vals):
        node = todo.pop(0)
        if idx < len(vals) and vals[idx] is not None:
            node.left = TreeNode(vals[idx])
            todo.append(node.left)
        idx += 1
        if idx < len(vals) and vals[idx] is not None:
            node.right = TreeNode(vals[idx])
            todo.append(node.right)
        idx += 1
    return root


def find(node, val):
    if node is None:
        return None
    if node.val == val:
        return node
    return find(node.left, val) or find(node.right, val)


def _same(a, b):
    if a is None or b is None:
        return a is b
    return a.val == b.val and _same(a.left, b.left) and _same(a.right, b.right)


for _vals, _text in [
    ([1, 2, 3, None, None, 4, 5], "1,2,N,N,3,4,N,N,5,N,N"),
    ([1, 2, None, 3], "1,2,3,N,N,N,N"),
    ([10, -5, 20, None, 7], "10,-5,N,7,N,N,20,N,N"),
    ([], "N"),
    ([7], "7,N,N"),
]:
    _root = build(_vals)
    assert serialize(_root) == _text
    assert _same(deserialize(_text), _root)
    assert serialize(deserialize(_text)) == _text
