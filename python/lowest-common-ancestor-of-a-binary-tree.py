def lowest_common_ancestor(root: "TreeNode | None",  #@1
                           p: "TreeNode", q: "TreeNode") -> "TreeNode | None":  #@2
    if root is None:  #@3
        return None  #@3
    if root is p or root is q:  #@4
        return root  #@4
    left = lowest_common_ancestor(root.left, p, q)  #@5
    right = lowest_common_ancestor(root.right, p, q)  #@6
    if left is not None and right is not None:  #@7
        return root  #@7
    if left is not None:  #@8
        return left  #@8
    return right  #@9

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


def _lca(vals, p, q):
    root = build(vals)
    return lowest_common_ancestor(root, find(root, p), find(root, q)).val


assert _lca([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 6, 4) == 5
assert _lca([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 5, 4) == 5
assert _lca([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 7, 8) == 3
assert _lca([1, 2], 1, 2) == 1
assert _lca([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 0, 8) == 1
assert _lca([1], 1, 1) == 1
