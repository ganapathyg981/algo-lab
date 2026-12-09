# TreeNode has val, left, right
def max_depth(root: "TreeNode | None") -> int:  #@2
    if root is None:  #@3
        return 0  #@3
    left = max_depth(root.left)  #@4
    right = max_depth(root.right)  #@5
    return 1 + max(left, right)  #@6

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


assert max_depth(build([3, 9, 20, None, None, 15, 7])) == 3
assert max_depth(build([1, 2, 3, 4, None, None, None, 5])) == 4
assert max_depth(build([1, None, 2, None, 3])) == 3
assert max_depth(build([1])) == 1
assert max_depth(None) == 0
