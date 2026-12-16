// Results from real runs with go 1.22.2.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Promoted field',
    code: 'type Base struct{ ID int }\ntype User struct {\n\tBase\n\tName string\n}\n\nu := User{Base: Base{ID: 7}, Name: "Ada"}\nfmt.Println(u.ID, u.Base.ID)',
    mark: ['Base', 'u.ID'],
    title: 'u.ID reaches Base.ID',
    result: '7 7',
    say: 'Embedding Base without a field name promotes its fields to User. u.ID is shorthand for u.Base.ID.',
  },
  {
    name: 'Promoted method',
    code: 'func (b Base) Label() string {\n\treturn fmt.Sprintf("#%d", b.ID)\n}\n\nu := User{Base: Base{ID: 7}, Name: "Ada"}\nfmt.Println(u.Label())',
    mark: ['u.Label()'],
    title: 'u.Label() calls Base.Label',
    result: '#7',
    say: 'Methods on Base are promoted too. Inside Label(), the receiver is still Base, not User.',
  },
  {
    name: 'Outer wins',
    code: 'func (u User) Label() string {\n\treturn u.Name + " " + u.Base.Label()\n}\n\nu := User{Base: Base{ID: 7}, Name: "Ada"}\nfmt.Println(u.Label(), u.Base.Label())',
    mark: ['u.Base.Label()'],
    title: 'User.Label shadows Base.Label',
    result: 'Ada #7 #7',
    say: 'If User defines its own Label(), u.Label() calls User.Label. The inner Base.Label is still there at u.Base.Label().',
  },
  {
    name: 'Not inheritance',
    code: 'func show(b Base) int { return b.ID }\n\nu := User{Base: Base{ID: 7}, Name: "Ada"}\nshow(u)',
    mark: ['show(u)'],
    title: 'User is not a Base',
    result: 'cannot use u (variable of type User) as Base value in argument to show',
    say: 'Embedding is composition, not inheritance. You must pass u.Base when a function asks for Base.',
  },
];
