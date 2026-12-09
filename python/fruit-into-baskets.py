def total_fruit(fruits: list[int]) -> int:  #@1
    count = {}  #@2
    left, best = 0, 0  #@3
    for right in range(len(fruits)):  #@4
        count[fruits[right]] = count.get(fruits[right], 0) + 1  #@5
        while len(count) > 2:  #@6
            f = fruits[left]  #@7
            count[f] -= 1  #@8
            if count[f] == 0:  #@9
                del count[f]  #@9
            left += 1  #@10
        best = max(best, right - left + 1)  #@12
    return best  #@14

# ---- tests (not shown in the app) ----
import random

assert total_fruit([1, 2, 3, 2, 2]) == 4
assert total_fruit([3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4]) == 5
assert total_fruit([1, 2, 1, 1, 2]) == 5
assert total_fruit([5]) == 1
assert total_fruit([]) == 0
random.seed(13)
for _ in range(300):
    f = [random.randint(0, 3) for _ in range(random.randint(1, 12))]
    want = max(j - i for i in range(len(f)) for j in range(i + 1, len(f) + 1)
               if len(set(f[i:j])) <= 2)
    assert total_fruit(f) == want
