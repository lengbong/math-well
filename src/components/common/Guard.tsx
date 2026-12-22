"use client";
/** 오류 경계: 안쪽이 그리다가 오류를 내도 그 자리만 안내로 바뀌고 화면의 나머지는 그대로다. */
import { Component, type ReactNode } from "react";

export class Guard extends Component<
  {
    /** 이것이 바뀌면(다른 위젯·그림이 오면) 저절로 풀린다 */
    resetKey: unknown;
    fallback: (retry: () => void) => ReactNode;
    children: ReactNode;
  },
  { key: unknown; failed: boolean }
> {
  state = { key: this.props.resetKey, failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }
  static getDerivedStateFromProps(props: { resetKey: unknown }, state: { key: unknown }) {
    return Object.is(props.resetKey, state.key) ? null : { key: props.resetKey, failed: false };
  }

  retry = () => this.setState({ failed: false });

  render() {
    return this.state.failed ? this.props.fallback(this.retry) : this.props.children;
  }
}
