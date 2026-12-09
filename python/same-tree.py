# TreeNode has val, left, right
def is_same_tree(p: "TreeNode | None", q: "TreeNode | None") -> bool:  #@2
    if p is None and q is None:  #@3
        return True  #@3
    if p is None or q is None:  #@4
        return False  #@4
    if p.val != q.val:  #@5
        return False  #@5
    return (is_same_tree(p.left, q.left)  #@6
            and is_same_tree(p.right, q.right))  #@7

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


assert is_same_tree(build([1, 2, 3, 4, None, None, 5]), build([1, 2, 3, 4, None, None, 5])) is True
assert is_same_tree(build([1, 2, 3, 4, 5, 6, 7]), build([1, 2, 3, 4, 8, 6, 7])) is False
assert is_same_tree(build([1, 2, 3]), build([1, 2, None, 3])) is False
assert is_same_tree(build([]), build([])) is True
assert is_same_tree(build([1]), None) is False
assert is_same_tree(build([1, 2]), build([1, None, 2])) is False
