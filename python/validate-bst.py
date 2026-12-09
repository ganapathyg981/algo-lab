# TreeNode has val, left, right
def is_valid_bst(root: "TreeNode | None") -> bool:  #@2
    return valid(root, float("-inf"), float("inf"))  #@3


def valid(node: "TreeNode | None", low: float, high: float) -> bool:  #@6
    if node is None:  #@7
        return True  #@7
    if node.val <= low or node.val >= high:  #@8
        return False  #@8
    return (valid(node.left, low, node.val)  #@9
            and valid(node.right, node.val, high))  #@10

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


assert is_valid_bst(build([8, 3, 10, 1, 6, None, 14, None, None, 4, 7])) is True
assert is_valid_bst(build([8, 3, 12, 1, 6, 5, 14])) is False
assert is_valid_bst(build([5, 3, 8, 1, 4, 8])) is False
assert is_valid_bst(build([7])) is True
assert is_valid_bst(None) is True
assert is_valid_bst(build([2, 2])) is False
assert is_valid_bst(build([5, 1, 7, None, 6])) is False
