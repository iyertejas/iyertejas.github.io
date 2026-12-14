---
layout: default
title: "Lecture 9: Markov decision processes and the Bellman equation"
description: "Notes for Lecture 9 of Advanced Probabilistic Methods Related to Reinforcement Learning (TU Berlin, Winter 2026/27): Markov decision processes, the value of a policy, the Bellman equation, policy evaluation by contraction, and likelihood ratios of histories."
nav: "teaching"
body_class: "course notes"
math: true
sims: true
---
# Lecture 9: Markov decision processes and the Bellman equation

[Advanced Probabilistic Methods Related to Reinforcement Learning](course-rl-2026.html) · TU Berlin · Winter 2026/27 · Lecture of 8 December 2026
{: .lede}

These notes cover the ninth lecture, the first of Part II: Markov decision processes, the value of a stationary policy as the unique solution of the Bellman equation ([Theorem 9.11](#theorem-9-11)), and likelihood ratios of histories.

Please report any errors or unclear points, in the lecture or by email.

## 1. From bandits to Markov decision processes

The bandit part of the course is done. Bandit methods are used widely in practice, for example in operations research and in industry (Amazon, Zalando).

In a bandit, the reward laws never change. In a Markov decision process, the reward is a function of a *state*, which changes when actions are played: an action now affects which rewards are available later.

Throughout, $$\mathbb R^S$$ is the set of functions $$V : S \to \mathbb R$$, viewed as column vectors indexed by $$S$$, with $$\lVert V \rVert = \max_{s \in S} \lvert V(s) \rvert$$.

**Definition 9.1 (Markov decision process).** A *Markov decision process* (MDP) consists of
{: #definition-9-1}

1. a finite set $$S$$ of states and a finite set $$A$$ of actions;
2. for each action $$a \in A$$, a matrix $$(P_a(s, s'))_{s, s' \in S}$$, where $$P_a(s, s')$$ is the probability of a transition from $$s$$ to $$s'$$ when $$a$$ is played;
3. for each state $$s \in S$$ and action $$a \in A$$, a reward law $$\mu_{s,a}$$, a probability measure on $$\mathbb R$$ with finite mean $$m(s, a)$$;
4. a discount factor $$\gamma \in [0, 1)$$.

In each round $$t$$, the learner sees the current state $$S_t$$ and plays an action $$A_t$$, and receives a reward $$X_t$$ with

$$
\mathbb P(X_t \in B \mid A_t, S_t) = \mu_{S_t, A_t}(B)
$$

for every Borel set $$B$$. The next state $$S_{t+1}$$ is drawn from $$P_{A_t}(S_t, \cdot)$$.

**Example 9.2 (the machine).** A machine is either good or worn, so $$S = \{\text{good}, \text{worn}\}$$ and $$A = \{\text{run}, \text{repair}\}$$. Running a good machine pays 1, and it wears with probability $$\tfrac12$$; running a worn machine pays $$\tfrac14$$, and it stays worn. Repairing pays 0, and the machine is good in the next round. That is,
{: #example-9-2}

$$
P_{\text{run}}(\text{good}, \text{good}) = P_{\text{run}}(\text{good}, \text{worn}) = \tfrac12, \qquad P_{\text{run}}(\text{worn}, \text{worn}) = 1, \qquad P_{\text{repair}}(\text{good}, \text{good}) = P_{\text{repair}}(\text{worn}, \text{good}) = 1,
$$

and the reward laws are the point masses $$\mu_{\text{good}, \text{run}} = \delta_1$$, $$\mu_{\text{worn}, \text{run}} = \delta_{1/4}$$ and $$\mu_{s, \text{repair}} = \delta_0$$.

**Definition 9.3 (history and policy).** A *history of length $$t$$* is
{: #definition-9-3}

$$
h_t = (s_1, a_1, x_1, \dots, s_{t-1}, a_{t-1}, x_{t-1}, s_t) \in (S \times A \times \mathbb R)^{t-1} \times S:
$$

the states, actions and rewards up to round $$t - 1$$, and the current state. A *policy* $$\pi = (\pi_t)_{t \in \mathbb N}$$ is a sequence of probability kernels

$$
\pi_t : A \times \big((S \times A \times \mathbb R)^{t-1} \times S\big) \to [0, 1],
$$

that is, for every $$a \in A$$, $$\pi_t(a, \cdot)$$ is a measurable function, and for every history $$h_t$$, $$\pi_t(\cdot, h_t)$$ is a probability measure on $$A$$. As for bandits ([Definition 1.3](course-rl-2026-lecture-1.html#definition-1-3)), $$\pi_t(a, h_t)$$ is the probability of playing $$a$$ in round $$t$$ after the history $$h_t$$.

A policy $$\pi$$ is

1. *Markov* if $$\pi_t(a, h_t)$$ depends on $$h_t$$ only through the current state $$s_t$$: $$\pi_t(a, h_t) = \pi_t(a, h'_t)$$ whenever $$h_t$$ and $$h'_t$$ end in the same state;
2. *stationary* if it is Markov and does not depend on $$t$$: $$\pi_t(a, h_t) = \pi(a, s_t)$$ for some $$\pi : A \times S \to [0, 1]$$;
3. *deterministic stationary* if, moreover, each $$\pi(\cdot, s)$$ is concentrated on a single action. We then write $$\pi(s)$$ for the action played in state $$s$$.

Given a starting state $$s$$ and a policy $$\pi$$, we write $$\mathbb P_{\pi,s}$$ and $$\mathbb E_{\pi,s}$$ for probabilities and expectations with respect to histories starting from $$s$$ and running $$\pi$$. That is, for every $$t$$, the history $$H_t = (S_1, A_1, X_1, \dots, S_t)$$ has law

$$
\mathbb P_{\pi,s}(S_1 = s_1, A_1 = a_1, X_1 \in dx_1, \dots, S_t = s_t) = \mathbf 1\{s_1 = s\} \prod_{u=1}^{t-1} \pi_u(a_u, h_u)\, \mu_{s_u, a_u}(dx_u)\, P_{a_u}(s_u, s_{u+1}).
$$

**Definition 9.4 (value of a policy).** The *value* of a policy $$\pi$$, given the initial state $$s$$, is
{: #definition-9-4}

$$
V_\pi(s) = \sum_{t=1}^\infty \gamma^{t-1}\, \mathbb E_{\pi,s}[X_t].
$$

Since $$\lvert \mathbb E_{\pi,s}[X_t] \rvert \le \max_{s', a} \lvert m(s', a) \rvert$$ and $$\gamma < 1$$, the series converges.

**Remark 9.5.** In this lecture and in Lecture 10, we know all the reward laws and transition probabilities. There is no learning: the problem is planning the best actions.
{: #remark-9-5}

## 2. The Bellman equation

**Definition 9.6 (notation).** For a stationary policy $$\pi$$ and states $$s, s' \in S$$, write
{: #definition-9-6}

$$
m_\pi(s) = \sum_{a \in A} \pi(a, s)\, m(s, a) \qquad \text{and} \qquad P_\pi(s, s') = \sum_{a \in A} \pi(a, s)\, P_a(s, s')
$$

for the mean reward in state $$s$$ and the transition probability from $$s$$ to $$s'$$ when $$\pi$$ is played.

**Lemma 9.7.** Let $$\pi$$ be a stationary policy and $$s$$ a state. Under $$\mathbb P_{\pi,s}$$, the states $$(S_t)_{t \in \mathbb N}$$ are a Markov chain with initial state $$s$$ and transition matrix $$P_\pi$$. In particular,
{: #lemma-9-7}

$$
\mathbb E_{\pi,s}[X_t] = \mathbb E_{\pi,s}[m_\pi(S_t)] = (P_\pi^{t-1} m_\pi)(s),
$$

where $$P_\pi^{t-1}$$ is the $$(t-1)$$th power of the matrix $$P_\pi$$ and $$m_\pi$$ is a vector.

*Proof.* Fix states $$s_1, \dots, s_{t+1}$$. In the law of the history, integrate out each reward, using that $$\mu_{s_u, a_u}$$ is a probability measure, and sum over the actions. Since $$\pi$$ depends only on the state and is the same in every round, the factor of round $$u$$ is $$\sum_{a_u \in A} \pi(a_u, s_u)\, P_{a_u}(s_u, s_{u+1}) = P_\pi(s_u, s_{u+1})$$, so

$$
\mathbb P_{\pi,s}(S_1 = s_1, \dots, S_{t+1} = s_{t+1}) = \mathbf 1\{s_1 = s\} \prod_{u=1}^{t} P_\pi(s_u, s_{u+1}).
$$

This is the law of the Markov chain. For the reward, do the same but keep $$x_t$$ in round $$t$$; with $$s_1 = s$$,

$$
\mathbb E_{\pi,s}[X_t] = \sum_{s_2, \dots, s_t \in S} \Big( \prod_{u=1}^{t-1} P_\pi(s_u, s_{u+1}) \Big) \sum_{a_t \in A} \pi(a_t, s_t) \int_{\mathbb R} x\, \mu_{s_t, a_t}(dx) = \sum_{s_t \in S} P_\pi^{t-1}(s, s_t)\, m_\pi(s_t) = (P_\pi^{t-1} m_\pi)(s). \quad \square
$$

**Theorem 9.8 (Bellman equation).** Let $$\pi$$ be a stationary policy. Then for every state $$s$$,
{: #theorem-9-8}

$$
V_\pi(s) = \sum_{a \in A} \pi(a, s) \Big( m(s, a) + \gamma \sum_{s' \in S} P_a(s, s')\, V_\pi(s') \Big) = m_\pi(s) + \gamma \sum_{s' \in S} P_\pi(s, s')\, V_\pi(s'),
$$

that is, $$V_\pi = m_\pi + \gamma P_\pi V_\pi$$: the reward from the first step plus the discounted reward from the future.

*Proof.* By [Definition 9.4](#definition-9-4) and [Lemma 9.7](#lemma-9-7),

$$
\begin{aligned}
V_\pi(s) &= \sum_{t=1}^\infty \gamma^{t-1}\, \mathbb E_{\pi,s}[X_t] = m_\pi(s) + \gamma \sum_{t=1}^\infty \gamma^{t-1}\, \mathbb E_{\pi,s}[X_{t+1}] \\
&= m_\pi(s) + \gamma \sum_{s' \in S} P_\pi(s, s') \sum_{t=1}^\infty \gamma^{t-1}\, (P_\pi^{t-1} m_\pi)(s') = m_\pi(s) + \gamma\, (P_\pi V_\pi)(s),
\end{aligned}
$$

where we wrote $$P_\pi^t = P_\pi P_\pi^{t-1}$$ and exchanged the finite sum over $$s'$$ with the sum over $$t$$. $$\square$$

## 3. Contraction and policy evaluation

**Definition 9.9 (Bellman operator).** For an MDP and a stationary policy $$\pi$$, define $$T_\pi : \mathbb R^S \to \mathbb R^S$$ by $$T_\pi V = m_\pi + \gamma P_\pi V$$, that is,
{: #definition-9-9}

$$
(T_\pi V)(s) = m_\pi(s) + \gamma \sum_{s' \in S} P_\pi(s, s')\, V(s').
$$

[Theorem 9.8](#theorem-9-8) says that $$V_\pi$$ is a fixed point of $$T_\pi$$.

**Lemma 9.10 (contraction).** For every stationary policy $$\pi$$ and all $$U, V \in \mathbb R^S$$,
{: #lemma-9-10}

$$
\lVert T_\pi U - T_\pi V \rVert \le \gamma\, \lVert U - V \rVert.
$$

*Proof.* For each $$s \in S$$, $$(T_\pi U - T_\pi V)(s) = \gamma \sum_{s'} P_\pi(s, s')\, (U(s') - V(s'))$$. Since $$P_\pi(s, \cdot)$$ is a probability measure, this is at most $$\gamma \lVert U - V \rVert$$ in absolute value. $$\square$$

**Theorem 9.11 (policy evaluation).** Let $$\pi$$ be a stationary policy.
{: #theorem-9-11}

(i) $$V_\pi$$ is the unique $$V \in \mathbb R^S$$ with $$V = T_\pi V$$.

(ii) For every $$V_0 \in \mathbb R^S$$ and $$k \ge 0$$, $$\lVert T_\pi^k V_0 - V_\pi \rVert \le \gamma^k \lVert V_0 - V_\pi \rVert$$.

(iii) The matrix $$I - \gamma P_\pi$$ is invertible, and $$V_\pi = (I - \gamma P_\pi)^{-1} m_\pi$$.

*Proof.* (i) $$V_\pi$$ is a fixed point by [Theorem 9.8](#theorem-9-8). If also $$U = T_\pi U$$, then $$\lVert U - V_\pi \rVert = \lVert T_\pi U - T_\pi V_\pi \rVert \le \gamma \lVert U - V_\pi \rVert$$ by [Lemma 9.10](#lemma-9-10), and since $$\gamma < 1$$, $$U = V_\pi$$.

(ii) By [Lemma 9.10](#lemma-9-10), $$\lVert T_\pi^{k+1} V_0 - V_\pi \rVert = \lVert T_\pi (T_\pi^k V_0) - T_\pi V_\pi \rVert \le \gamma \lVert T_\pi^k V_0 - V_\pi \rVert$$; induct on $$k$$.

(iii) If $$(I - \gamma P_\pi) W = 0$$, then $$W = \gamma P_\pi W$$, so $$\lVert W \rVert \le \gamma \lVert W \rVert$$ as in the proof of [Lemma 9.10](#lemma-9-10), and $$W = 0$$. So $$I - \gamma P_\pi$$ has trivial null space and is invertible. But $$(I - \gamma P_\pi) V_\pi = m_\pi$$ is the Bellman equation. $$\square$$

So $$V_\pi$$ can be computed by solving a linear system, or by applying $$T_\pi$$ repeatedly to any starting vector, which shrinks the error by a factor $$\gamma$$ at each step.

**Where the assumptions are used.** Stationarity of $$\pi$$: [Lemma 9.7](#lemma-9-7), hence [Theorem 9.8](#theorem-9-8). $$\gamma < 1$$: convergence of the series in [Definition 9.4](#definition-9-4), and uniqueness in (i) and (iii). Finite means: $$V_\pi$$ is finite. $$S$$ finite: in (iii), where a square matrix with trivial null space is invertible.

## 4. Likelihood ratios of histories

From Lecture 11 on, the learner does not know the MDP, and, as in Part I, the first question is how well a history can tell two MDPs apart.

Fix a policy $$\pi$$, an initial state $$s$$ and $$n \in \mathbb N$$. Consider two MDPs with the same $$S$$, $$A$$ and $$\gamma$$, with transition matrices $$P_a$$ and $$P'_a$$ and reward laws $$\mu_{s', a}$$ and $$\mu'_{s', a}$$. Write $$\mathbb P$$ and $$\mathbb P'$$ for the laws of the history $$H_{n+1}$$ when $$\pi$$ is run from $$s$$ in the two MDPs, and $$\mathbb E$$ for the expectation under $$\mathbb P$$.

**Lemma 9.12 (likelihood ratio of histories).** Assume that $$\mu_{s', a} \ll \mu'_{s', a}$$ for all $$(s', a)$$, and that $$P'_a(s', s'') = 0$$ implies $$P_a(s', s'') = 0$$. Then $$\mathbb P \ll \mathbb P'$$, and for every history $$h_{n+1} = (s_1, a_1, x_1, \dots, s_{n+1})$$ with $$s_1 = s$$ and $$P'_{a_u}(s_u, s_{u+1}) > 0$$ for all $$u \le n$$,
{: #lemma-9-12}

$$
\frac{d\mathbb P}{d\mathbb P'}(h_{n+1}) = \prod_{u=1}^n \frac{d\mu_{s_u, a_u}}{d\mu'_{s_u, a_u}}(x_u)\, \frac{P_{a_u}(s_u, s_{u+1})}{P'_{a_u}(s_u, s_{u+1})}.
$$

*Proof.* Similar to [Lemma 3.5](course-rl-2026-lecture-3.html#lemma-3-5), with the law of the history of an MDP in place of that of a bandit; [Exercise 9.1](course-rl-2026-sheet-9.html#exercise-9-1). $$\square$$

As for bandits, the policy factors cancel: only rewards and transitions carry information about which MDP we are in.

**Definition 9.13 (visit counts).** For an MDP, $$(s, a) \in S \times A$$ and a horizon $$n \in \mathbb N$$, write
{: #definition-9-13}

$$
N_{s,a}(n) = \sum_{t=1}^n \mathbf 1\{(S_t, A_t) = (s, a)\}.
$$

**Lemma 9.14 (divergence decomposition).** With $$\mathbb P$$ and $$\mathbb P'$$ as in [Lemma 9.12](#lemma-9-12), and the convention $$0 \cdot \infty = 0$$,
{: #lemma-9-14}

$$
\mathrm{KL}(\mathbb P \,\Vert\, \mathbb P') = \sum_{(s', a) \in S \times A} \mathbb E[N_{s', a}(n)] \Big( \mathrm{KL}(\mu_{s', a} \,\Vert\, \mu'_{s', a}) + \mathrm{KL}\big(P_a(s', \cdot) \,\Vert\, P'_a(s', \cdot)\big) \Big),
$$

where $$\mathrm{KL}\big(P_a(s', \cdot) \,\Vert\, P'_a(s', \cdot)\big) = \sum_{s''} P_a(s', s'') \log \dfrac{P_a(s', s'')}{P'_a(s', s'')}$$.

*Proof.* Immediate from [Lemma 9.12](#lemma-9-12), as [Lemma 3.6](course-rl-2026-lecture-3.html#lemma-3-6) follows from [Lemma 3.5](course-rl-2026-lecture-3.html#lemma-3-5); [Exercise 9.2](course-rl-2026-sheet-9.html#exercise-9-2). $$\square$$

## 5. Next lecture

Lecture 10 looks for the best policy: is there a policy that is best from every state at once?

## Check yourself

Ten true-or-false questions on this lecture. Decide, then click to see the reasoning; nothing is recorded.

{% include quiz-lecture-9.html %}

## Reading

- M. L. Puterman, *Markov Decision Processes: Discrete Stochastic Dynamic Programming*, Wiley, 1994: Chapter 6, for discounted MDPs and policy evaluation.
- L. Döring et al., *The Mathematics of Reinforcement Learning*: the main text for Part II.

<nav class="notes-nav" aria-label="Course notes"><a href="course-rl-2026-lecture-7.html">← Lectures 7–8</a><a href="course-rl-2026-sheet-9.html">Exercise Sheet 9</a><a href="course-rl-2026-results.html">Results so far</a><a href="course-rl-2026.html">Course page</a><a href="course-rl-2026/lecture-10.html">Lecture 10 →</a></nav>
