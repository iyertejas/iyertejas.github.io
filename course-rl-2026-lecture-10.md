---
layout: lecture-10-page
title: "Lecture 10: Dynamic programming"
description: "Self-study page for Lecture 10 of Advanced Probabilistic Methods Related to Reinforcement Learning (TU Berlin, Winter 2026/27): the optimal value, the Bellman optimality equation, value iteration, policy improvement, excessive functions and optimal stopping."
nav: "teaching"
body_class: "course notes"
math: true
---
<!-- The page shown at this address is the interactive self-study page in _layouts/lecture-10-page.html.
     This text is not displayed: it is the same lecture written out as notes, which the course
     assistant (_tools/course-chat) reads. Keep the two in step. -->

# Lecture 10: Dynamic programming

[Advanced Probabilistic Methods Related to Reinforcement Learning](course-rl-2026.html) · TU Berlin · Winter 2026/27 · Self-study lecture of 15 December 2026
{: .lede}

Lecture 9 computed the value of a given policy. This lecture finds the best policy when the MDP is known: there is an optimal policy that is deterministic and stationary, and an algorithm called *value iteration* finds its value $$V^*$$ by repeatedly improving a guess ([Theorem 10.6](#theorem-10-6)).

## 1. Recap and the optimal value

The running example is the machine of Example 9.2. It is either good or worn. Running a good machine pays 1, and it wears with probability 1/2. Running a worn machine pays 1 with probability 1/4 and 0 otherwise, a mean of 1/4, and it stays worn. Repairing pays 0, and the machine is good in the next round.

Recap of Lecture 9. The value of a policy $$\pi$$ is $$V_\pi(s) = \sum_{t \ge 1} \gamma^{t-1}\, \mathbb E_{\pi,s}[X_t]$$ (Definition 9.4). For a stationary policy $$\pi$$, write $$m_\pi(s) = \sum_a \pi(a, s)\, m(s, a)$$ and $$P_\pi(s, s') = \sum_a \pi(a, s)\, P_a(s, s')$$ (Definition 9.6). Then $$V_\pi$$ is the unique fixed point of the Bellman operator $$T_\pi V = m_\pi + \gamma P_\pi V$$ (Definition 9.9), which is a $$\gamma$$-contraction in the norm $$\lVert V \rVert = \max_s \lvert V(s) \rvert$$ (Lemma 9.10, Theorem 9.11). The Bellman equation (Theorem 9.8) says that the value now is the mean reward now plus the discounted value of the state reached next.

What the discount factor means. Suppose the game ends after each round with probability $$1 - \gamma$$, independently of everything else. Then round $$t$$ is played with probability $$\gamma^{t-1}$$, so $$V_\pi(s)$$ is the expected total reward of a game of random length, which lasts $$1/(1-\gamma)$$ rounds on average. A reward later is worth less because the game may be over by then.

In the machine with $$\gamma = 1/2$$, "never repair" has value 3/2 in good and 1/2 in worn: in worn, $$V(\text{worn}) = \frac14 + \frac12 V(\text{worn})$$. "Repair when worn" has value 8/5 in good and 4/5 in worn (Exercise 9.3).

**Definition 10.1 (optimal value).** The optimal value is the function $$V^*$$ on $$S$$ given by $$V^*(s) = \sup_\pi V_\pi(s)$$, the supremum over all policies. A policy $$\pi$$ is *optimal* if $$V_\pi(s) = V^*(s)$$ for every state $$s$$.
{: #definition-10-1}

Since $$\lvert V_\pi(s) \rvert \le \max_{s',a} \lvert m(s', a) \rvert/(1-\gamma)$$ for every policy, $$V^*$$ is finite. A supremum need not be attained, and different start states might need different policies; Theorem 10.6 shows that one deterministic stationary policy attains $$V^*(s)$$ from every start state at once.

## 2. The Bellman optimality operator and value iteration

**Definition 10.2 (Bellman optimality operator, greedy policies).** For $$V \in \mathbb R^S$$, define $$TV \in \mathbb R^S$$ by $$(TV)(s) = \max_{a \in A}\big(m(s, a) + \gamma \sum_{s'} P_a(s, s')\, V(s')\big)$$. The equation $$V = TV$$ is the *Bellman optimality equation*. A deterministic stationary policy $$\pi$$ is *greedy* with respect to $$V$$ if, in every state $$s$$, the action $$\pi(s)$$ attains this maximum; equivalently, $$T_\pi V = TV$$. Since $$A$$ is finite, greedy policies exist.
{: #definition-10-2}

The expression in brackets is called the *bracket* of $$a$$ in $$s$$: the mean reward now plus the discounted value of where $$a$$ leads. For every stationary policy $$\pi$$, $$T_\pi V \le TV$$, since $$(T_\pi V)(s)$$ is a weighted average of the brackets and $$(TV)(s)$$ is their maximum. In the machine with $$\gamma = 1/2$$, $$(TV)(\text{worn}) = \max\{\frac14 + \frac12 V(\text{worn}),\ \frac12 V(\text{good})\}$$ and $$(TV)(\text{good}) = \max\{1 + \frac12(\frac12 V(\text{good}) + \frac12 V(\text{worn})),\ \frac12 V(\text{good})\}$$.

**Lemma 10.3 (monotone contraction).** Let $$U, V \in \mathbb R^S$$. (a) If $$U \le V$$, then $$TU \le TV$$, and $$T_\pi U \le T_\pi V$$ for every stationary policy $$\pi$$. (b) $$\lVert TU - TV \rVert \le \gamma \lVert U - V \rVert$$.
{: #lemma-10-3}

*Proof.* The new ingredient is a fact about maxima: for functions $$f, g$$ on a finite set, $$\lvert \max f - \max g \rvert \le \max_a \lvert f(a) - g(a) \rvert$$. Indeed, if $$a'$$ attains the maximum of $$f$$, then $$\max f - \max g \le f(a') - g(a') \le \max_a \lvert f(a) - g(a) \rvert$$, since $$\max g \ge g(a')$$; swapping $$f$$ and $$g$$ gives the absolute value. (a) The entries $$P_a(s, s')$$ are nonnegative, so each bracket, and every term of $$T_\pi V$$, is nondecreasing in $$V$$. (b) In each state $$s$$, apply the fact with $$f(a)$$ and $$g(a)$$ the brackets for $$U$$ and for $$V$$: $$\lvert (TU)(s) - (TV)(s) \rvert \le \gamma \max_a \lvert \sum_{s'} P_a(s, s')(U(s') - V(s')) \rvert \le \gamma \lVert U - V \rVert$$, since the entries of each row $$P_a(s, \cdot)$$ are nonnegative and sum to 1. □

An algorithm called *value iteration* starts from some $$V_0 \in \mathbb R^S$$ and repeatedly applies $$T$$: $$V_{k+1} = TV_k$$, so $$V_k = T^k V_0$$.

**Lemma 10.4 (value iteration).** The Bellman optimality equation $$V = TV$$ has exactly one solution $$W \in \mathbb R^S$$. For every $$V_0 \in \mathbb R^S$$ and $$k \ge 0$$, $$\lVert T^k V_0 - W \rVert \le \gamma^k \lVert V_0 - W \rVert$$.
{: #lemma-10-4}

*Proof.* Let $$V_k = T^k V_0$$. By Lemma 10.3(b) and induction, $$\lVert V_{k+1} - V_k \rVert \le \gamma^k \lVert V_1 - V_0 \rVert$$, so for $$j > k$$, $$\lVert V_j - V_k \rVert \le \frac{\gamma^k}{1-\gamma} \lVert V_1 - V_0 \rVert$$. So for each state $$s$$, $$(V_k(s))_{k \ge 0}$$ is a Cauchy sequence; let $$W(s)$$ be its limit. By Lemma 10.3(b), $$T$$ is continuous, so $$W = \lim V_{k+1} = \lim TV_k = TW$$. Uniqueness and the rate follow from Lemma 10.3(b) exactly as in Theorem 9.11(i) and (ii). □

This is Banach's fixed point theorem in $$\mathbb R^S$$. In Lecture 9, probability gave the fixed point of $$T_\pi$$: $$V_\pi$$ itself, by the Bellman equation (Theorem 9.8). For $$T$$ no policy whose value is fixed is known yet, so existence comes from the contraction. Theorem 10.6 shows that $$W = V^*$$.

Two steps of value iteration on the machine with $$\gamma = 1/2$$, from $$V_0 = 0$$: with $$V_0 = 0$$ each bracket is just the mean reward, so $$V_1 = (1, \frac14)$$ (good, worn), and running attains both maxima. Then running a good machine gives $$1 + \frac12(\frac12 \cdot 1 + \frac12 \cdot \frac14) = \frac{21}{16}$$ and repairing gives $$\frac12$$; in worn, running gives $$\frac14 + \frac12 \cdot \frac14 = \frac38$$ and repairing gives $$\frac12$$. So $$V_2 = (\frac{21}{16}, \frac12)$$, and from $$V_1$$ on the greedy policy repairs a worn machine. The iterates never reach $$V^* = (8/5, 4/5)$$ exactly, but the greedy policy is optimal long before they converge. "Never repair" is optimal exactly when $$\gamma \le 2/7$$: repairing gives up a mean reward of 1/4 now and pays off only later through a good machine.

## 3. A deterministic stationary optimal policy

The plan: show that $$W = V^*$$. One inequality is easy: a greedy policy has value $$W$$, so $$W \le V^*$$. The other needs a bound that holds for every policy, including those that remember and randomise.

**Lemma 10.5 (no policy beats a solution of TV ≤ V).** Let $$V \in \mathbb R^S$$ satisfy $$TV \le V$$. Then $$V_\pi \le V$$ for every policy $$\pi$$.
{: #lemma-10-5}

*Proof.* Fix a policy $$\pi$$ and a state $$s$$, and write $$\mathbb E$$ for $$\mathbb E_{\pi,s}$$. Claim: for every $$t \ge 1$$, $$\mathbb E[X_t + \gamma V(S_{t+1})] \le \mathbb E[V(S_t)]$$. Given the history $$H_t$$, the action $$A_t$$ is drawn from $$\pi_t(\cdot, H_t)$$, then $$X_t$$ has law $$\mu_{S_t, A_t}$$ and $$S_{t+1}$$ has law $$P_{A_t}(S_t, \cdot)$$. Integrating the law of the history over round $$t$$ gives $$\mathbb E[X_t + \gamma V(S_{t+1})] = \mathbb E[\sum_a \pi_t(a, H_t)(m(S_t, a) + \gamma \sum_{s'} P_a(S_t, s') V(s'))] \le \mathbb E[(TV)(S_t)] \le \mathbb E[V(S_t)]$$: a weighted average of the brackets is at most their maximum, and $$TV \le V$$. No stationarity is used: the weights may depend on the whole history. Multiplying the claim by $$\gamma^{t-1}$$ and summing over $$t = 1, \dots, k$$, the sum telescopes and $$S_1 = s$$, so $$\sum_{t=1}^k \gamma^{t-1}\, \mathbb E[X_t] \le V(s) - \gamma^k\, \mathbb E[V(S_{k+1})] \le V(s) + \gamma^k \lVert V \rVert$$. Letting $$k \to \infty$$ gives $$V_\pi(s) \le V(s)$$. □

The proof of the claim works given the history $$H_t$$, not only on average, so $$\sum_{t<k} \gamma^{t-1} X_t + \gamma^{k-1} V(S_k)$$, $$k \ge 1$$, is a supermartingale under every policy. The policy enters only through the weights $$\pi_t(a, H_t)$$ of an average, and any weights give at most the maximum: that is why memory and randomisation cannot help. For $$V = V_\pi$$ and a stationary $$\pi$$, the same process is a martingale (Exercise 9.5).

**Theorem 10.6 (Bellman optimality).** Let $$W$$ be the solution of the Bellman optimality equation (Lemma 10.4). (a) $$V^* = W$$: the optimal value is the unique solution of $$V = TV$$. (b) Every deterministic stationary policy that is greedy with respect to $$V^*$$ is optimal. In particular, an optimal deterministic stationary policy exists. (c) A deterministic stationary policy $$\pi$$ is optimal if and only if it is greedy with respect to its own value $$V_\pi$$. (d) For every $$V_0 \in \mathbb R^S$$ and $$k \ge 0$$, $$\lVert T^k V_0 - V^* \rVert \le \gamma^k \lVert V_0 - V^* \rVert$$.
{: #theorem-10-6}

*Proof.* (a) Let $$\pi$$ be greedy with respect to $$W$$. Then $$T_\pi W = TW = W$$, so $$W = V_\pi$$ by Theorem 9.11(i), and $$V_\pi \le V^*$$: so $$W \le V^*$$. Conversely, $$TW = W$$, so Lemma 10.5 applies to $$W$$ and gives $$V_{\pi'} \le W$$ for every policy $$\pi'$$: so $$V^* \le W$$. (b) If $$\pi$$ is greedy with respect to $$V^* = W$$, then as in (a), $$V_\pi = W = V^*$$. (c) If $$\pi$$ is optimal, then $$TV_\pi = TV^* = V^* = V_\pi = T_\pi V_\pi$$, so $$\pi$$ is greedy with respect to $$V_\pi$$. Conversely, if $$T_\pi V_\pi = TV_\pi$$, then $$V_\pi = T_\pi V_\pi = TV_\pi$$, so $$V_\pi = W = V^*$$ by Lemma 10.4 and (a). (d) is Lemma 10.4. □

Where the assumptions are used. $$A$$ finite: a greedy policy exists. If $$A$$ were infinite, with the maximum in $$T$$ replaced by a supremum and the rewards bounded, a supremum need not be attained: (a) still holds, and for each $$\varepsilon > 0$$ there is a policy within $$\varepsilon$$ of $$V^*$$, but possibly none that attains it, so (b) and (c) can fail. $$\gamma < 1$$: the contraction, hence uniqueness in (a) and the rate in (d), and $$\gamma^k \lVert V \rVert \to 0$$ in Lemma 10.5. Rewards with finite means: all values are bounded. $$S$$ finite: only for convenience; the proofs work for countable $$S$$ if the means $$m(s, a)$$ are bounded, with bounded $$V$$ and $$\lVert V \rVert = \sup_s \lvert V(s) \rvert$$. The policy in Lemma 10.5 is arbitrary.

The optimal policy of the machine with $$\gamma = 1/2$$. With respect to the value of "repair when worn", 8/5 in good and 4/5 in worn, the brackets are: in good, run 8/5 and repair 4/5; in worn, run 13/20 and repair 4/5. So "repair when worn" plays the larger bracket in both states: it is greedy with respect to its own value, hence optimal by Theorem 10.6(c), and $$V^*$$ is 8/5 in good and 4/5 in worn.

## 4. Policy improvement

Theorem 10.6(c) is a test for optimality. When a policy fails it, acting greedily on its value never hurts, and repeating this reaches an optimal policy.

**Lemma 10.7 (policy improvement).** Let $$\pi$$ be a stationary policy, and $$\pi'$$ a deterministic stationary policy that is greedy with respect to $$V_\pi$$. Then $$V_{\pi'} \ge V_\pi$$. If $$V_{\pi'} = V_\pi$$, then $$\pi$$ is optimal.
{: #lemma-10-7}

*Proof.* $$T_{\pi'} V_\pi = TV_\pi \ge T_\pi V_\pi = V_\pi$$. By Lemma 10.3(a), $$T_{\pi'}^{k+1} V_\pi = T_{\pi'}(T_{\pi'}^k V_\pi) \ge T_{\pi'} V_\pi \ge V_\pi$$ whenever $$T_{\pi'}^k V_\pi \ge V_\pi$$, so by induction $$T_{\pi'}^k V_\pi \ge V_\pi$$ for every $$k$$. Letting $$k \to \infty$$, by Theorem 9.11(ii), gives $$V_{\pi'} \ge V_\pi$$. If $$V_{\pi'} = V_\pi$$, then $$V_\pi = T_{\pi'} V_{\pi'} = T_{\pi'} V_\pi = TV_\pi$$, so $$V_\pi = V^*$$ by Theorem 10.6(a). □

Repeating the improvement step is called *policy iteration*. If each step keeps the current action whenever it attains the maximum, the value increases strictly in some state until the policy is optimal, and there are only finitely many deterministic stationary policies. So policy iteration stops after finitely many steps, at an optimal policy. In the machine with $$\gamma = 1/2$$, one improvement step turns "never repair" into "repair when worn", which is optimal.

**Remark 10.8 (value iteration looks ahead k rounds).** $$(T^k 0)(s)$$ is the largest value of the first $$k$$ rounds, $$\sum_{t=1}^k \gamma^{t-1}\, \mathbb E_{\pi,s}[X_t]$$, over all policies $$\pi$$. So $$V_1$$ and $$V_2$$ in Section 2 are the best values over one and two rounds; with one round left, repairing never pays. With finitely many rounds the best action depends on the round; only an infinite horizon makes an optimal policy stationary.
{: #remark-10-8}

**Remark 10.9 (from planning to learning).** Let $$Q^*(s, a) = m(s, a) + \gamma \sum_{s'} P_a(s, s')\, V^*(s')$$, the value of playing $$a$$ in $$s$$ and then playing optimally. By Theorem 10.6(b), playing in each state an action with the largest $$Q^*(s, a)$$ is optimal, and once $$Q^*$$ is known this needs no model. Lectures 12 and 13 estimate $$V_\pi$$ and $$Q^*$$ from samples, by noisy versions of the iterations in Theorem 9.11(ii) and Lemma 10.4, when the transition probabilities and reward laws are unknown.
{: #remark-10-9}

Value iteration improves values, policy iteration improves policies; both need the model.

## 5. Excessive functions and optimal stopping

A function $$V \in \mathbb R^S$$ is called *excessive* if $$TV \le V$$.

**Proposition 10.10 (the smallest excessive function).** $$V^*$$ is excessive, and $$V^* \le V$$ for every excessive $$V$$. So $$V^*$$ is the smallest excessive function.
{: #proposition-10-10}

*Proof.* By Theorem 10.6(a), $$TV^* = V^*$$, so $$V^*$$ is excessive. If $$V$$ is excessive, Lemma 10.5 gives $$V_\pi \le V$$ for every policy $$\pi$$, so $$V^* \le V$$. □

So every excessive function is an upper bound for $$V^*$$. For example, the constant $$c = \max_{s,a} m(s, a)/(1-\gamma)$$ is excessive, since $$(Tc)(s) = \max_a m(s, a) + \gamma c \le c$$, so $$V^* \le c$$.

Optimal stopping. Let $$q$$ be a stochastic matrix on $$S$$ and $$g$$ a function on $$S$$, the payoff. A Markov chain with transition matrix $$q$$ runs. In each round, in state $$s$$, we either stop and receive $$g(s)$$, which ends the game, or continue, receiving nothing, and the chain moves on. This is called an *optimal stopping problem*. It is an MDP: add a state $$\dagger$$ in which the game has ended, with reward 0 forever; stopping in $$s$$ pays $$g(s)$$ and moves to $$\dagger$$; continuing pays 0 and moves according to $$q(s, \cdot)$$. A policy is a stopping rule, which may use the whole past and randomise. Writing $$(qV)(s) = \sum_{s'} q(s, s') V(s')$$, the Bellman optimality operator at $$s \in S$$, for $$V$$ with $$V(\dagger) = 0$$, is $$(TV)(s) = \max\{g(s),\ \gamma (qV)(s)\}$$: stop when the payoff now is at least the discounted value of waiting.

**Theorem 10.11 (optimal stopping).** Let $$V^*$$ be the optimal value of the stopping problem, on $$S$$. (a) $$V^*$$ is the smallest function $$V$$ on $$S$$ with $$V \ge g$$ and $$V \ge \gamma qV$$. It is called the *Snell envelope* of $$g$$. (b) It is optimal to stop at the first round in which the chain is in $$\{s : V^*(s) = g(s)\}$$.
{: #theorem-10-11}

*Proof.* (a) An excessive $$V$$ has $$V(\dagger) \ge \gamma V(\dagger)$$, so $$V(\dagger) \ge 0$$, and then $$V(s) \ge g(s) + \gamma V(\dagger) \ge g(s)$$ and $$V(s) \ge \gamma (qV)(s)$$ on $$S$$. Conversely, a function on $$S$$ with $$V \ge g$$ and $$V \ge \gamma qV$$, extended by $$V(\dagger) = 0$$, is excessive. Since $$V^*(\dagger) = 0$$, Proposition 10.10 gives (a). (b) Stopping in $$s$$ attains the maximum exactly when $$g(s) \ge \gamma (qV^*)(s)$$, that is, when $$V^*(s) = g(s)$$. So the rule in (b), stopping on ties, is greedy with respect to $$V^*$$, and it is optimal by Theorem 10.6(b). □

$$V^*$$ never lies below $$g$$, since stopping at once is always allowed. Where waiting is worth more, $$V^* > g$$, and there it is optimal to continue.

**Proposition 10.12 (a fair random walk).** Let $$S = \{0, 1, \dots, N\}$$, with $$q(0, 0) = q(N, N) = 1$$ and $$q(s, s-1) = q(s, s+1) = \frac12$$ for $$0 < s < N$$, and let $$g \ge 0$$. Let $$C$$ be the smallest concave function on $$S$$ with $$C \ge g$$, called the *concave majorant* of $$g$$, where concave means $$C(s) \ge \frac12(C(s-1) + C(s+1))$$ for $$0 < s < N$$. Then the Snell envelope is at most $$C$$ for every $$\gamma$$, and it increases to $$C$$ as $$\gamma \uparrow 1$$.
{: #proposition-10-12}

*Proof.* Write $$V^*_\gamma$$ for the Snell envelope with discount factor $$\gamma$$, and $$T_\gamma$$ for the operator. $$C \ge qC$$, with equality at 0 and $$N$$, and $$C \ge g \ge 0$$, so $$C \ge \gamma qC$$; by Theorem 10.11(a), $$V^*_\gamma \le C$$. If $$\gamma \le \gamma'$$, then $$T_{\gamma'} V^*_\gamma \ge T_\gamma V^*_\gamma = V^*_\gamma$$, since $$V^*_\gamma \ge 0$$. By monotonicity (Lemma 10.3(a)), $$T_{\gamma'}^k V^*_\gamma \ge V^*_\gamma$$ for every $$k$$, and letting $$k \to \infty$$ gives $$V^*_{\gamma'} \ge V^*_\gamma$$. So the limit $$L$$ as $$\gamma \uparrow 1$$ exists and $$L \le C$$. Letting $$\gamma \uparrow 1$$ in $$V^*_\gamma \ge g$$ and $$V^*_\gamma \ge \gamma qV^*_\gamma$$ gives $$L \ge g$$ and $$L \ge qL$$: $$L$$ is concave and above $$g$$, so $$L \ge C$$. □

So a patient player stops exactly where $$g$$ touches its concave majorant. For example, if $$g = 1$$ at $$N$$ and 0 elsewhere, the concave majorant is $$s/N$$, the probability that the walk reaches $$N$$ before 0. Lowering $$\gamma$$ lowers $$V^*$$, so the set where it is optimal to stop grows: an impatient player stops earlier.

In optimal stopping, $$V^*$$ is the smallest function above the payoff that does not grow, after discounting, along the chain; stop where it meets the payoff.

## Reading

- D. Blackwell, "Discounted dynamic programming", *Annals of Mathematical Statistics* 36 (1965), 226–235. Optimal stationary policies beyond finite state spaces.
- L. Döring et al., *The Mathematics of Reinforcement Learning*. The main text for Part II.
- R. A. Howard, *Dynamic Programming and Markov Processes*, MIT Press, 1960. Policy iteration.
- M. L. Puterman, *Markov Decision Processes: Discrete Stochastic Dynamic Programming*, Wiley, 1994, Chapter 6. Value iteration and policy iteration.
