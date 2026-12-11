---
layout: default
title: "Exercise Sheet 9"
description: "Exercise Sheet 9 for Advanced Probabilistic Methods Related to Reinforcement Learning (TU Berlin, Winter 2026/27): likelihood ratios of MDP histories, the four policies of the machine, discounting as a random horizon, and the Bellman equation as a martingale."
nav: "teaching"
body_class: "course notes"
math: true
---
# Exercise Sheet 9

[Advanced Probabilistic Methods Related to Reinforcement Learning](course-rl-2026.html) · TU Berlin · Winter 2026/27
{: .lede}

Notation as in the [Lecture 9 notes](course-rl-2026-lecture-9.html): $$\mathbb P$$ and $$\mathbb P'$$ are the laws of the history $$H_{n+1}$$ when the policy $$\pi$$ is run from the state $$s$$ in the two MDPs of Section 4. Exercises marked <span class="tag">used later</span> are needed in later lectures. Click *Solution* under an exercise or part to reveal its solution.

**Exercise 9.1 (likelihood ratio of histories).** Prove [Lemma 9.12](course-rl-2026-lecture-9.html#lemma-9-12), following the proof of [Lemma 3.5](course-rl-2026-lecture-3.html#lemma-3-5). Where is the assumption that $$P'_a(s', s'') = 0$$ implies $$P_a(s', s'') = 0$$ used?
{: #exercise-9-1}

<details class="solution" markdown="1">
<summary>Solution</summary>

Let $$C$$ be a measurable set of histories of length $$n + 1$$. By the law of the history, $$\mathbb P(H_{n+1} \in C)$$ is a sum over $$s_1, a_1, \dots, a_n, s_{n+1}$$ of iterated integrals, with $$x_n$$ innermost:

$$
\mathbb P(H_{n+1} \in C) = \sum \int \!\cdots\! \int \mathbf 1_C(h_{n+1})\, \mathbf 1\{s_1 = s\} \prod_{u=1}^n \pi_u(a_u, h_u)\, \mu_{s_u, a_u}(dx_u)\, P_{a_u}(s_u, s_{u+1}).
$$

A term with $$P_{a_u}(s_u, s_{u+1}) = 0$$ for some $$u$$ is $$0$$. In every other term, $$P'_{a_u}(s_u, s_{u+1}) > 0$$ for all $$u$$, by the assumption on the transitions, so we may write $$P_{a_u}(s_u, s_{u+1})$$ as the ratio $$P_{a_u}(s_u, s_{u+1})/P'_{a_u}(s_u, s_{u+1})$$ times $$P'_{a_u}(s_u, s_{u+1})$$. Substituting also $$\mu_{s_u,a_u}(dx_u) = \frac{d\mu_{s_u,a_u}}{d\mu'_{s_u,a_u}}(x_u)\, \mu'_{s_u,a_u}(dx_u)$$, the sum, now over the terms with $$P'_{a_u}(s_u, s_{u+1}) > 0$$ for all $$u$$, becomes

$$
\begin{aligned}
\mathbb P(H_{n+1} \in C) &= \sum \int \!\cdots\! \int \mathbf 1_C(h_{n+1})\, \mathbf 1\{s_1 = s\} \prod_{u=1}^n \pi_u(a_u, h_u)\, \frac{d\mu_{s_u, a_u}}{d\mu'_{s_u, a_u}}(x_u)\, \frac{P_{a_u}(s_u, s_{u+1})}{P'_{a_u}(s_u, s_{u+1})}\, \mu'_{s_u, a_u}(dx_u)\, P'_{a_u}(s_u, s_{u+1}) \\
&= \mathbb E'\Big[\mathbf 1_C(H_{n+1}) \prod_{u=1}^n \frac{d\mu_{S_u, A_u}}{d\mu'_{S_u, A_u}}(X_u)\, \frac{P_{A_u}(S_u, S_{u+1})}{P'_{A_u}(S_u, S_{u+1})}\Big],
\end{aligned}
$$

where $$\mathbb E'$$ is the expectation under $$\mathbb P'$$, and the product is well defined since $$\mathbb P'$$-almost surely $$P'_{A_u}(S_u, S_{u+1}) > 0$$ for all $$u$$. The policy factors are the same on both sides. Since this holds for every $$C$$, $$\mathbb P \ll \mathbb P'$$, with density the product in [Lemma 9.12](course-rl-2026-lecture-9.html#lemma-9-12).

The assumption on the transitions is used to divide by $$P'_{a_u}(s_u, s_{u+1})$$. Without it, $$\mathbb P$$ could give positive probability to a transition that never happens under $$\mathbb P'$$, and then $$\mathbb P$$ is not absolutely continuous with respect to $$\mathbb P'$$.

</details>

**Exercise 9.2 (divergence decomposition).** Prove [Lemma 9.14](course-rl-2026-lecture-9.html#lemma-9-14), following the proof of [Lemma 3.6](course-rl-2026-lecture-3.html#lemma-3-6).
{: #exercise-9-2}

<details class="solution" markdown="1">
<summary>Solution</summary>

For $$u \le n$$, let

$$
L_u = \log \frac{d\mu_{S_u, A_u}}{d\mu'_{S_u, A_u}}(X_u) + \log \frac{P_{A_u}(S_u, S_{u+1})}{P'_{A_u}(S_u, S_{u+1})}.
$$

By [Lemma 9.12](course-rl-2026-lecture-9.html#lemma-9-12) and [Definition 3.1](course-rl-2026-lecture-3.html#definition-3-1), $$\mathrm{KL}(\mathbb P \,\Vert\, \mathbb P') = \mathbb E[L_1 + \dots + L_n]$$. By the law of the history, given $$H_u$$ and $$A_u$$, the reward $$X_u$$ and the next state $$S_{u+1}$$ are independent with laws $$\mu_{S_u,A_u}$$ and $$P_{A_u}(S_u, \cdot)$$. Hence

$$
\mathbb E[L_u \mid H_u, A_u] = \mathrm{KL}(\mu_{S_u, A_u} \,\Vert\, \mu'_{S_u, A_u}) + \mathrm{KL}\big(P_{A_u}(S_u, \cdot) \,\Vert\, P'_{A_u}(S_u, \cdot)\big) = \sum_{(s', a)} \mathbf 1\{(S_u, A_u) = (s', a)\}\, k_{s', a},
$$

where $$k_{s',a} = \mathrm{KL}(\mu_{s',a} \,\Vert\, \mu'_{s',a}) + \mathrm{KL}(P_a(s', \cdot) \,\Vert\, P'_a(s', \cdot))$$.

These expectations are well defined. Write $$y^- = \max(-y, 0)$$ for the negative part of $$y \in \mathbb R$$. Then $$L_u^-$$ is at most the sum of the negative parts of the two logarithms. If $$(S_u, A_u) = (s', a)$$, then given $$H_u$$ and $$A_u$$, the reward $$X_u$$ has law $$\mu_{s',a}$$, so

$$
\mathbb E\Big[\Big(\log \frac{d\mu_{s', a}}{d\mu'_{s', a}}(X_u)\Big)^- \,\Big|\, H_u, A_u\Big] = \int \Big(\frac{d\mu_{s', a}}{d\mu'_{s', a}}(x) \log \frac{d\mu_{s', a}}{d\mu'_{s', a}}(x)\Big)^- \mu'_{s', a}(dx) \le \frac1e,
$$

since $$y \log y \ge -1/e$$ for $$y \ge 0$$. The same holds for the second logarithm, with the sum over $$s''$$ against $$P'_a(s', \cdot)$$ in place of the integral. So $$\mathbb E[L_u^-] \le 2/e$$: each $$\mathbb E[L_u]$$ lies in $$(-\infty, \infty]$$, it is the expectation of $$\mathbb E[L_u \mid H_u, A_u]$$, and the expectation of $$L_1 + \dots + L_n$$ is the sum of the expectations. Taking expectations and summing over $$u$$,

$$
\mathrm{KL}(\mathbb P \,\Vert\, \mathbb P') = \sum_{(s', a)} k_{s', a}\, \mathbb E\Big[\sum_{u=1}^n \mathbf 1\{(S_u, A_u) = (s', a)\}\Big] = \sum_{(s', a)} \mathbb E[N_{s', a}(n)]\, k_{s', a}. \qquad \square
$$

</details>

**Exercise 9.3 (the four policies of the machine).** <span class="tag">used later</span> In the machine ([Example 9.2](course-rl-2026-lecture-9.html#example-9-2)) with $$\gamma = \frac12$$, use the Bellman equation ([Theorem 9.8](course-rl-2026-lecture-9.html#theorem-9-8)) to compute $$V_\pi$$ for the four deterministic stationary policies: never repair, repair when worn, always repair, and repair when good and run when worn. Which policy has the largest value from both states?
{: #exercise-9-3}

<details class="solution" markdown="1">
<summary>Solution</summary>

Write $$V = (V(\text{good}), V(\text{worn}))$$.

- Never repair: $$V(\text{worn}) = \frac14 + \frac12 V(\text{worn})$$ and $$V(\text{good}) = 1 + \frac12\big(\frac12 V(\text{good}) + \frac12 V(\text{worn})\big)$$, so $$V = (\frac32, \frac12)$$.
- Repair when worn: $$V(\text{worn}) = \frac12 V(\text{good})$$ and $$V(\text{good}) = 1 + \frac12\big(\frac12 V(\text{good}) + \frac12 V(\text{worn})\big)$$, so $$V = (\frac85, \frac45)$$.
- Always repair: every reward is $$0$$, so $$V = (0, 0)$$.
- Repair when good, run when worn: repairing keeps the machine good, so $$V(\text{good}) = \frac12 V(\text{good})$$, and a worn machine stays worn, so $$V(\text{worn}) = \frac14 + \frac12 V(\text{worn})$$. Hence $$V = (0, \frac12)$$.

"Repair when worn" has the largest value from both states.

</details>

**Exercise 9.4 (discounting as a random horizon).** Let $$\pi$$ be a policy and $$s$$ a state. On one probability space, let the history have law $$\mathbb P_{\pi,s}$$, and let $$T$$ be a random variable independent of it with $$\mathbb P(T \ge t) = \gamma^{t-1}$$ for $$t \in \mathbb N$$: the game stops after each round with probability $$1 - \gamma$$. Show that $$V_\pi(s) = \mathbb E[X_1 + \dots + X_T]$$ and $$\mathbb E[T] = 1/(1 - \gamma)$$.
{: #exercise-9-4}

<details class="solution" markdown="1">
<summary>Solution</summary>

Write $$X_1 + \dots + X_T = \sum_{t \ge 1} X_t \mathbf 1\{T \ge t\}$$. Let $$c = \max_{(s', a)} \int \lvert x \rvert\, \mu_{s',a}(dx)$$, finite since the reward laws have finite means. Then $$\mathbb E\lvert X_t \rvert \le c$$, so by independence $$\sum_t \mathbb E[\lvert X_t \rvert \mathbf 1\{T \ge t\}] \le c/(1 - \gamma) < \infty$$, and we may exchange expectation and sum:

$$
\mathbb E[X_1 + \dots + X_T] = \sum_{t \ge 1} \mathbb E[X_t]\, \mathbb P(T \ge t) = \sum_{t \ge 1} \gamma^{t-1}\, \mathbb E_{\pi,s}[X_t] = V_\pi(s).
$$

Taking all rewards equal to $$1$$ gives $$\mathbb E[T] = 1/(1 - \gamma)$$.

</details>

**Exercise 9.5 (the Bellman equation as a martingale).** <span class="tag">used later</span> Let $$\pi$$ be a stationary policy and $$s$$ a state, and write $$\mathbb E$$ for $$\mathbb E_{\pi,s}$$.
{: #exercise-9-5}

(a) Show that $$\mathbb E[X_t + \gamma V_\pi(S_{t+1}) \mid H_t] = V_\pi(S_t)$$ for every $$t$$. The difference $$X_t + \gamma V_\pi(S_{t+1}) - V_\pi(S_t)$$ is called the *temporal-difference error*: the reward now plus the discounted value of the next state, minus the value of the current state.

<details class="solution" markdown="1">
<summary>Solution</summary>

By the law of the history, given $$H_t$$ the action $$A_t$$ has law $$\pi(\cdot, S_t)$$, and given $$H_t$$ and $$A_t$$, the reward $$X_t$$ and the next state $$S_{t+1}$$ have laws $$\mu_{S_t,A_t}$$ and $$P_{A_t}(S_t, \cdot)$$. Hence, by [Theorem 9.8](course-rl-2026-lecture-9.html#theorem-9-8),

$$
\mathbb E[X_t + \gamma V_\pi(S_{t+1}) \mid H_t] = \sum_{a \in A} \pi(a, S_t) \Big( m(S_t, a) + \gamma \sum_{s' \in S} P_a(S_t, s')\, V_\pi(s') \Big) = V_\pi(S_t).
$$

</details>

(b) Deduce that $$M_k = \sum_{t=1}^k \gamma^{t-1} X_t + \gamma^k V_\pi(S_{k+1})$$, $$k \ge 0$$, is a martingale with respect to $$(H_{k+1})$$ with $$\mathbb E[M_k] = V_\pi(s)$$ for every $$k$$.

<details class="solution" markdown="1">
<summary>Solution</summary>

$$M_k$$ is a function of $$H_{k+1}$$ and is integrable. Since $$M_k - M_{k-1} = \gamma^{k-1}\big(X_k + \gamma V_\pi(S_{k+1}) - V_\pi(S_k)\big)$$, (a) gives $$\mathbb E[M_k \mid H_k] = M_{k-1}$$. So $$\mathbb E[M_k] = \mathbb E[M_0] = V_\pi(S_1) = V_\pi(s)$$.

</details>

<nav class="notes-nav" aria-label="Course notes"><a href="course-rl-2026-lecture-9.html">Lecture 9 notes</a><a href="course-rl-2026-results.html">Results so far</a><a href="course-rl-2026.html">Course page</a></nav>
