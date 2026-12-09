class DetectSquares:  #@1
    def __init__(self):
        self.counts = {}  # (x, y) -> how many times that point was added  #@2
        self.points = []  #@3

    def add(self, point: list[int]) -> None:  #@5
        key = (point[0], point[1])  #@6
        self.counts[key] = self.counts.get(key, 0) + 1  #@7
        self.points.append(point)  #@8

    def count(self, point: list[int]) -> int:  #@11
        px, py, total = point[0], point[1], 0  #@12
        for p in self.points:  # p is the opposite corner  #@13
            x, y = p[0], p[1]  #@14
            dx = abs(px - x)  #@15
            dy = abs(py - y)  #@16
            if dx != dy or dx == 0:  #@17
                continue  #@17
            total += self.counts.get((x, py), 0) * self.counts.get((px, y), 0)  #@18,19
        return total  #@21

# ---- tests (not shown in the app) ----
import random


def run(ops):
    ds = DetectSquares()
    out = []
    for op in ops:
        name, x, y = op.split()
        if name == "add":
            ds.add([int(x), int(y)])
            out.append(None)
        else:
            out.append(ds.count([int(x), int(y)]))
    return out


assert run(["add 1 4", "add 4 1", "add 1 1", "count 4 4", "count 5 3", "add 4 1",
            "count 4 4"]) == [None, None, None, 1, 0, None, 2]
assert run(["add 0 0", "add 0 2", "add 2 0", "add 4 2", "add 2 4", "add 4 4",
            "count 2 2"]) == [None] * 6 + [2]
assert run(["count 2 2", "add 1 1", "add 1 4", "count 4 4", "add 4 1", "count 4 4",
            "count 1 1"]) == [0, None, None, 0, None, 1, 0]
assert run(["add 0 0", "add 0 0", "add 2 0", "add 0 2", "add 0 2", "count 2 2"]) == [None] * 5 + [4]
assert run(["count 0 0"]) == [0]


def brute(points, q):
    total = 0
    n = len(points)
    for i in range(n):
        for j in range(n):
            for k in range(n):
                if len({i, j, k}) < 3:
                    continue
                a, b, c = points[i], points[j], points[k]
                side = abs(a[0] - q[0])
                # a = opposite corner, b shares y with the query, c shares x
                if side > 0 and abs(a[1] - q[1]) == side and b == [a[0], q[1]] \
                        and c == [q[0], a[1]]:
                    total += 1
    return total


random.seed(19)
for _ in range(100):
    ds = DetectSquares()
    pts = []
    for _ in range(random.randint(0, 9)):
        p = [random.randint(0, 3), random.randint(0, 3)]
        ds.add(p)
        pts.append(p)
    q = [random.randint(0, 3), random.randint(0, 3)]
    assert ds.count(q) == brute(pts, q)
