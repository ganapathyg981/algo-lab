def asteroid_collision(asteroids: list[int]) -> list[int]:  #@1
    stack = []  #@2
    for a in asteroids:  #@3
        while stack and a < 0 and stack[-1] > 0:  #@4
            diff = a + stack[-1]  #@5
            if diff < 0:  #@6
                stack.pop()  #@7
            elif diff > 0:  #@8
                a = 0  #@9
            else:  #@10
                stack.pop()  #@11
                a = 0  #@12
        if a != 0:  #@15
            stack.append(a)  #@15
    res = [0] * len(stack)  #@17
    for i in range(len(res) - 1, -1, -1):  #@18
        res[i] = stack.pop()  #@19
    return res  #@21

# ---- tests (not shown in the app) ----
import random

assert asteroid_collision([5, 10, -5]) == [5, 10]
assert asteroid_collision([4, 7, 1, 2, -3, -7, 17, 15, -16]) == [4, 17]
assert asteroid_collision([8, -8]) == []
assert asteroid_collision([-2, -1, 1, 2]) == [-2, -1, 1, 2]
assert asteroid_collision([]) == []
assert asteroid_collision([10, 2, -5]) == [10]


def _brute(a):
    a = list(a)
    changed = True
    while changed:
        changed = False
        for i in range(len(a) - 1):
            if a[i] > 0 and a[i + 1] < 0:
                if a[i] > -a[i + 1]:
                    del a[i + 1]
                elif a[i] < -a[i + 1]:
                    del a[i]
                else:
                    del a[i:i + 2]
                changed = True
                break
    return a


random.seed(24)
for _ in range(400):
    a = [random.choice([-1, 1]) * random.randint(1, 6) for _ in range(random.randint(0, 9))]
    assert asteroid_collision(a) == _brute(a)
