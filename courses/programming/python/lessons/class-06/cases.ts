// Results from real runs with Python 3.14.6.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: 'Override + super()',
    code: `class Logger:
    def log(self, msg):
        print(msg)

class TimestampLogger(Logger):
    def log(self, msg):
        super().log("[now] " + msg)

TimestampLogger().log("started")`,
    mark: ['super().log'],
    result: '[now] started',
    say: 'TimestampLogger overrides log, adds a prefix, and delegates the printing to Logger.log via super().',
  },
  {
    name: 'super().__init__',
    code: `class Animal:
    def __init__(self, name):
        self.name = name

class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name)
        self.breed = breed

d = Dog("Rex", "collie")
print(d.name, d.breed)`,
    mark: ['super().__init__(name)'],
    result: 'Rex collie',
    say: 'Overriding __init__ replaces Animal.__init__. Calling super().__init__(name) runs the parent setup first.',
  },
  {
    name: 'Cooperative super()',
    code: `class Base:
    def save(self):
        print("Base.save")

class LogMixin(Base):
    def save(self):
        print("LogMixin.save")
        super().save()

class AuditMixin(Base):
    def save(self):
        print("AuditMixin.save")
        super().save()

class Record(LogMixin, AuditMixin):
    pass

Record().save()`,
    mark: ['super().save()'],
    result: `LogMixin.save
AuditMixin.save
Base.save`,
    say: 'In LogMixin, super().save() calls AuditMixin.save (the next class in line), not Base.save directly.',
  },
];
