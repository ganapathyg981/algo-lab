class TimeMap:  #@1
    def __init__(self):
        # each key holds a list of (time, value) pairs, in the order they were saved
        self.map = {}  #@3

    def set(self, key: str, value: str, timestamp: int) -> None:  #@5
        if key not in self.map:  #@6
            self.map[key] = []  #@6
        self.map[key].append((timestamp, value))  #@7

    def get(self, key: str, timestamp: int) -> str:  #@10
        if key not in self.map:  #@11
            return ""  #@11
        pairs = self.map[key]  #@12
        lo, hi = 0, len(pairs) - 1  #@13
        res = ""  #@14
        while lo <= hi:  #@15
            mid = (lo + hi) // 2  #@16
            if pairs[mid][0] <= timestamp:  #@17
                res = pairs[mid][1]  #@18
                lo = mid + 1  #@19
            else:  #@20
                hi = mid - 1  #@21
        return res  #@24

# ---- tests (not shown in the app) ----
def _run(ops):
    tm = TimeMap()
    out = []
    for op in ops:
        if op[0] == "set":
            tm.set(op[1], op[2], op[3])
        else:
            out.append(tm.get(op[1], op[2]))
    return out


assert _run([["set", "mood", "calm", 10], ["set", "mood", "busy", 20],
             ["set", "mood", "tired", 30], ["set", "mood", "happy", 40],
             ["set", "mood", "sleepy", 50], ["get", "mood", 35], ["get", "mood", 50],
             ["get", "mood", 5]]) == ["tired", "sleepy", ""]
assert _run([["set", "foo", "bar", 1], ["get", "foo", 1], ["get", "foo", 3],
             ["set", "foo", "bar2", 4], ["get", "foo", 4],
             ["get", "foo", 5]]) == ["bar", "bar", "bar2", "bar2"]
assert _run([["set", "alice", "happy", 1], ["set", "bob", "sad", 2], ["set", "alice", "sad", 3],
             ["set", "bob", "ok", 6], ["set", "alice", "glad", 7], ["get", "alice", 5],
             ["get", "bob", 2], ["get", "carol", 4],
             ["get", "alice", 9]]) == ["sad", "sad", "", "glad"]
assert _run([["get", "key", 1], ["set", "key", "v1", 5], ["set", "key", "v2", 8],
             ["get", "key", 3], ["get", "key", 6]]) == ["", "", "v1"]
assert _run([["get", "nothing", 1]]) == [""]
