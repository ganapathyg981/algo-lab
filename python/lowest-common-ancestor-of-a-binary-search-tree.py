# a BST: smaller values on the left, larger values on the right
def lowest_common_ancestor(root: "TreeNode",  #@2
                           p: "TreeNode", q: "TreeNode") -> "TreeNode | None":  #@3
    cur = root  #@4
    while cur is not None:  #@5
        if p.val < cur.val and q.val < cur.val:  #@6
            cur = cur.left  #@7
        elif p.val > cur.val and q.val > cur.val:  #@8
            cur = cur.right  #@9
        else:  #@10
            return cur  #@11
    return None  #@14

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


assert _lca([20, 10, 30, 5, 15, 25, 35, 3, 7, 12, 17], 12, 17) == 15
assert _lca([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5], 2, 8) == 6
assert _lca([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5], 2, 4) == 2
assert _lca([2, 1], 2, 1) == 2
assert _lca([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5], 3, 5) == 4
assert _lca([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5], 7, 7) == 7
