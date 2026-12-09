# TreeNode has val, left, right
def is_subtree(root: "TreeNode | None", sub_root: "TreeNode | None") -> bool:  #@2
    if sub_root is None:  #@3
        return True  #@3
    if root is None:  #@4
        return False  #@4
    if same_tree(root, sub_root):  #@5
        return True  #@5
    return (is_subtree(root.left, sub_root)  #@6
            or is_subtree(root.right, sub_root))  #@7


def same_tree(p: "TreeNode | None", q: "TreeNode | None") -> bool:  #@10
    if p is None and q is None:  #@11
        return True  #@11
    if p is None or q is None:  #@12
        return False  #@12
    if p.val != q.val:  #@13
        return False  #@13
    return (same_tree(p.left, q.left)  #@14
            and same_tree(p.right, q.right))  #@15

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


assert is_subtree(build([3, 4, 5, 1, 2]), build([4, 1, 2])) is True
assert is_subtree(build([3, 4, 5, 1, 2, None, None, None, None, 0]), build([4, 1, 2])) is False
assert is_subtree(build([4, 4, 5, 1, 2]), build([4, 1, 2])) is True
assert is_subtree(build([1]), build([1])) is True
assert is_subtree(build([1]), None) is True
assert is_subtree(None, build([1])) is False
assert is_subtree(build([1, 2, 3]), build([2, 3])) is False
