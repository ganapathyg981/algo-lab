def cal_points(operations: list[str]) -> int:  #@1
    stack = []  #@2
    for op in operations:  #@3
        if op == "+":  #@4
            top = stack.pop()  #@5
            new_score = top + stack[-1]  #@6
            stack.append(top)  #@7
            stack.append(new_score)  #@8
        elif op == "D":  #@9
            stack.append(2 * stack[-1])  #@10
        elif op == "C":  #@11
            stack.pop()  #@12
        else:  #@13
            stack.append(int(op))  #@14
    total = 0  #@17
    for score in stack:  #@18
        total += score  #@18
    return total  #@19

# ---- tests (not shown in the app) ----
assert cal_points("5,2,C,D,+".split(",")) == 30
assert cal_points("5,-2,4,C,D,9,+,+".split(",")) == 27
assert cal_points("1,C".split(",")) == 0
assert cal_points("3,4,+,D,+".split(",")) == 49
assert cal_points([]) == 0
assert cal_points(["-7"]) == -7
