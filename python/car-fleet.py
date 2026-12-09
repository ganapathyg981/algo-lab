def car_fleet(target: int, position: list[int], speed: list[int]) -> int:  #@1
    n = len(position)  #@2
    cars = [[0, 0] for _ in range(n)]  #@3
    for i in range(n):  #@4
        cars[i] = [position[i], speed[i]]  #@5
    cars.sort(key=lambda car: car[0], reverse=True)  #@7
    stack = []  #@8
    for car in cars:  #@9
        time = (target - car[0]) / car[1]  #@10
        if not stack or time > stack[-1]:  #@11
            stack.append(time)  #@12
    return len(stack)  #@15

# ---- tests (not shown in the app) ----
assert car_fleet(12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]) == 3
assert car_fleet(100, [0, 2, 4], [4, 2, 1]) == 1
assert car_fleet(10, [6, 3, 0], [3, 2, 1]) == 3
assert car_fleet(10, [3], [3]) == 1
assert car_fleet(10, [], []) == 0
assert car_fleet(10, [0, 4, 2], [2, 1, 3]) == 1
