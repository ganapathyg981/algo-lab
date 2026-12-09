# TreeNode has val, left, right
def kth_smallest(root: "TreeNode | None", k: int) -> int:  #@4
    count = 0  #@2,5
    answer = -1  #@2

    def inorder(node: "TreeNode | None") -> None:  #@10
        nonlocal count, answer
        if node is None:  #@11
            return  #@11
        inorder(node.left)  #@12
        if count == k:  #@13
            return  #@13
        count += 1  #@14
        if count == k:  #@15
            answer = node.val  #@15
            return  #@15
        inorder(node.right)  #@16

    inorder(root)  #@6
    return answer  #@7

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


assert kth_smallest(build([5, 3, 6, 2, 4, None, None, 1]), 3) == 3
assert kth_smallest(build([3, 1, 4, None, 2]), 1) == 1
assert kth_smallest(build([8, 3, 10, 1, 6, None, 14]), 6) == 14
assert kth_smallest(build([7]), 1) == 7
assert kth_smallest(build([2, 1, 3]), 3) == 3

import random


def _insert(node, v):
    if node is None:
        return TreeNode(v)
    if v < node.val:
        node.left = _insert(node.left, v)
    else:
        node.right = _insert(node.right, v)
    return node


for _ in range(200):
    vals = random.sample(range(100), random.randint(1, 12))
    root = None
    for v in vals:
        root = _insert(root, v)
    k = random.randint(1, len(vals))
    assert kth_smallest(root, k) == sorted(vals)[k - 1]
