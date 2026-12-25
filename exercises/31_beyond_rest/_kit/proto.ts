// Reads the text of a small .proto file, so that a test can write and read messages
// with it and no generated code. It knows messages with plain fields, `optional` and
// `reserved`, and refuses what the real compiler, protoc, refuses there.
import { create, createFileRegistry, type DescMessage, fromBinary, type Message, toBinary } from "@bufbuild/protobuf";
import { FieldDescriptorProto_Label, FieldDescriptorProto_Type, FileDescriptorProtoSchema } from "@bufbuild/protobuf/wkt";

const { STRING, BOOL, DOUBLE, INT32, INT64, UINT32, SINT32 } = FieldDescriptorProto_Type;
const TYPES = new Map([
	["string", STRING],
	["bool", BOOL],
	["double", DOUBLE],
	["int32", INT32],
	["int64", INT64],
	["uint32", UINT32],
	["sint32", SINT32],
]);

interface Field {
	name: string;
	number: number;
	type: string;
	optional: boolean;
}

function fieldsOf(message: string, body: string): Field[] {
	const fields: Field[] = [];
	const names = new Set<string>();
	const ranges: { from: number; to: number }[] = [];
	const rest = body.slice(body.lastIndexOf(";") + 1).trim();
	if (rest !== "") throw new Error(`${message}: a ";" is missing after "${rest}"`);
	for (const line of body.split(";").map((part) => part.trim().replace(/\s+/g, " "))) {
		if (line === "") continue;
		if (line.startsWith("reserved ")) {
			const items = line.slice("reserved ".length).split(",");
			if (/["']/.test(line) && items.some((item) => /^ *\d/.test(item)))
				throw new Error(`${message}: numbers and names need a \`reserved\` each`);
			for (const item of items) {
				const [, name, from, to = from] = /^ *(?:["'](\w+)["']|(\d+)(?: to (\d+|max))?) *$/.exec(item) ?? [];
				if (name === undefined && from === undefined) throw new Error(`${message}: cannot read "${line}"`);
				if (name !== undefined) names.add(name);
				else ranges.push({ from: Number(from), to: to === "max" ? Number.POSITIVE_INFINITY : Number(to) });
			}
			continue;
		}
		const [, optional, type = "", name = "", number = ""] =
			/^(optional )?(\w+) (\w+) ?= ?(\d+)(?: ?\[(?:,? ?(?:deprecated ?= ?(?:true|false)|json_name ?= ?(?:"\w+"|'\w+')) ?)+\])?$/.exec(
				line,
			) ?? [];
		if (!TYPES.has(type)) throw new Error(`${message}: cannot read "${line}"`);
		fields.push({ name, number: Number(number), type, optional: optional !== undefined });
	}
	for (const { name, number } of fields) {
		if (number === 0 || number > 536_870_911 || (number >= 19_000 && number <= 19_999))
			throw new Error(`${message}: "${name}" cannot have the number ${number}, protobuf does not allow it`);
		if (fields.filter((f) => f.number === number).length > 1) throw new Error(`${message}: two fields have the number ${number}`);
		if (fields.filter((f) => f.name === name).length > 1) throw new Error(`${message}: two fields have the name "${name}"`);
		if (ranges.some(({ from, to }) => from <= number && number <= to))
			throw new Error(`${message}: "${name}" uses the number ${number}, which is reserved`);
		if (names.has(name)) throw new Error(`${message}: the name "${name}" is reserved`);
	}
	return fields;
}

export interface Contract {
	/** The bytes of a message. The names of the fields are those of the .proto file. */
	write(message: string, values: Record<string, unknown>): Uint8Array;
	/** What a program with this contract reads in the bytes. Fields of other contracts are left out. */
	read(message: string, bytes: Uint8Array): Record<string, unknown>;
}

export function readProto(source: string): Contract {
	const text = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, " ");
	const messages = [...text.matchAll(/\bmessage\s+(\w+)\s*\{([^}]*)\}/g)].map(([, name = "", body = ""]) => ({
		name,
		fields: fieldsOf(name, body),
	}));
	const file = create(FileDescriptorProtoSchema, {
		name: "contract.proto",
		syntax: "proto3",
		messageType: messages.map(({ name, fields }) => ({
			name,
			oneofDecl: fields.filter((f) => f.optional).map((f) => ({ name: `_${f.name}` })),
			field: fields.map((f) => ({
				name: f.name,
				number: f.number,
				type: TYPES.get(f.type) ?? STRING,
				label: FieldDescriptorProto_Label.OPTIONAL,
				...(f.optional && { proto3Optional: true, oneofIndex: fields.filter((o) => o.optional).indexOf(f) }),
			})),
		})),
	});
	const registry = createFileRegistry(file, () => undefined);
	const find = (name: string): DescMessage => {
		const found = registry.getMessage(name);
		if (found === undefined) throw new Error(`the contract has no message ${name}`);
		return found;
	};
	return {
		write(message, values) {
			const desc = find(message);
			const init = Object.entries(values).map(([name, value]) => {
				const field = desc.fields.find((f) => f.name === name);
				if (field === undefined) throw new Error(`${message} has no field "${name}"`);
				return [field.localName, value];
			});
			return toBinary(desc, create(desc, Object.fromEntries(init)));
		},
		read(message, bytes) {
			const desc = find(message);
			const got = fromBinary(desc, bytes) as Message & Record<string, unknown>;
			return Object.fromEntries(desc.fields.map((f) => [f.name, got[f.localName]]));
		},
	};
}
