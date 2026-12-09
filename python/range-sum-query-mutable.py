class NumArray:  #@1
    def __init__(self, nums: list[int]):  #@4
        self.n = len(nums)  #@2,5
        self.tree = [0] * (4 * self.n)  # tree[node] = sum of that node's range  #@3,6
        self.build(nums, 1, 0, self.n - 1)  #@7

    def build(self, nums: list[int], node: int, lo: int, hi: int) -> None:  #@9
        if lo == hi:  #@10
            self.tree[node] = nums[lo]  #@10
            return  #@10
        mid = (lo + hi) // 2  #@11
        self.build(nums, 2 * node, lo, mid)  #@12
        self.build(nums, 2 * node + 1, mid + 1, hi)  #@13
        self.tree[node] = self.tree[2 * node] + self.tree[2 * node + 1]  #@14

    def update(self, index: int, val: int) -> None:  #@16
        self.update_node(1, 0, self.n - 1, index, val)  #@17

    def update_node(self, node: int, lo: int, hi: int, index: int, val: int) -> None:  #@19
        if lo == hi:  #@20
            self.tree[node] = val  #@20
            return  #@20
        mid = (lo + hi) // 2  #@21
        if index <= mid:  #@22
            self.update_node(2 * node, lo, mid, index, val)  #@22
        else:  #@23
            self.update_node(2 * node + 1, mid + 1, hi, index, val)  #@23
        self.tree[node] = self.tree[2 * node] + self.tree[2 * node + 1]  #@24

    def sum_range(self, left: int, right: int) -> int:  #@26
        return self.query(1, 0, self.n - 1, left, right)  #@27

    def query(self, node: int, lo: int, hi: int, left: int, right: int) -> int:  #@29
        if right < lo or hi < left:  #@30
            return 0  #@30
        if left <= lo and hi <= right:  #@31
            return self.tree[node]  #@31
        mid = (lo + hi) // 2  #@32
        return (self.query(2 * node, lo, mid, left, right)  #@33
                + self.query(2 * node + 1, mid + 1, hi, left, right))  #@34

# ---- tests (not shown in the app) ----
import random


def _run(nums, ops):
    arr = NumArray(nums)
    out = []
    for kind, a, b in ops:
        if kind == "sum":
            out.append(arr.sum_range(a, b))
        else:
            arr.update(a, b)
    return out


assert _run([2, 1, 5, 3, 4, 6], [["sum", 1, 4], ["update", 2, 9], ["sum", 1, 4]]) == [13, 17]
assert _run([1, 3, 5], [["sum", 0, 2], ["update", 1, 2], ["sum", 0, 2]]) == [9, 8]
assert _run([4, -1, 3, 7, 2, 5, 1], [["sum", 2, 5], ["update", 3, -4], ["sum", 2, 5],
                                    ["update", 6, 8], ["sum", 3, 3]]) == [17, 6, -4]
assert _run([5], [["sum", 0, 0], ["update", 0, -3], ["sum", 0, 0]]) == [5, -3]

random.seed(9)
for _ in range(100):
    nums = [random.randint(-20, 20) for _ in range(random.randint(1, 12))]
    arr = NumArray(nums)
    for _ in range(30):
        if random.random() < 0.5:
            i, v = random.randrange(len(nums)), random.randint(-20, 20)
            nums[i] = v
            arr.update(i, v)
        else:
            a = random.randrange(len(nums))
            b = random.randint(a, len(nums) - 1)
            assert arr.sum_range(a, b) == sum(nums[a:b + 1])
