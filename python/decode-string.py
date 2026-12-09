def decode_string(s: str) -> str:  #@1
    counts = []  #@2
    texts = []  #@3
    cur = ""  #@4
    k = 0  #@5
    for c in s:  #@6
        if c.isdigit():  #@7
            k = k * 10 + int(c)  #@8
        elif c == "[":  #@9
            counts.append(k)  #@10
            texts.append(cur)  #@11
            cur = ""  #@12
            k = 0  #@13
        elif c == "]":  #@14
            times = counts.pop()  #@15
            before = texts.pop()  #@16
            for j in range(times):  #@17
                before += cur  #@17
            cur = before  #@18
        else:  #@19
            cur += c  #@20
    return cur  #@23

# ---- tests (not shown in the app) ----
assert decode_string("3[a2[c]]") == "accaccacc"
assert decode_string("2[abc]3[cd]ef") == "abcabccdcdcdef"
assert decode_string("12[z]") == "z" * 12
assert decode_string("abc") == "abc"
assert decode_string("") == ""
assert decode_string("a0[b]c") == "ac"
