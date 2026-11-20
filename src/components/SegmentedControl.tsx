import { For, type Accessor, type Component, type Setter } from 'solid-js'
import './SegmentedControl.sass'

type SegmentedControlProps = {
  title: string
  options: string[]
  currentValue: Accessor<boolean | null>
  set: Setter<boolean | null>
}

const SegmentedControl: Component<SegmentedControlProps> = (props) => {
  const getValue = (index: number) => index === 0 ? null : index === 1 ? false : true

  return (
    <div class='segmented-control'>
      <p>{props.title}</p>
      <section>
        <For each={props.options.slice(0, 3)}>
          {(option, index) => (
            <button classList={{ active: props.currentValue() === getValue(index()) }}
                    onClick={() => props.set(getValue(index()))}>
              {option}
            </button>
          )}
        </For>
      </section>
    </div>
  )
}

export default SegmentedControl
