using System.Buffers.Binary;
using System.Text;

namespace MiniStorage;

public enum WalOperation : byte
{
    Put = 1,
    Delete = 2,
}

public readonly record struct WalRecord(WalOperation Operation, string Key, byte[] Value);

/// <summary>
/// Write-Ahead Log (WAL) biner append-only:
/// [PayloadLength:4][Crc32:4][Op:1][KeyLen:4][KeyUtf8][ValLen:4][ValBytes]
/// Mendukung deteksi korupsi CRC32 dan pemotongan aman bila terjadi torn write di tail.
/// </summary>
public sealed class WriteAheadLog : IDisposable
{
    private readonly string _path;
    private FileStream _stream;

    public WriteAheadLog(string path)
    {
        _path = path;
        Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(path))!);
        _stream = new FileStream(path, FileMode.OpenOrCreate, FileAccess.ReadWrite, FileShare.Read);
        _stream.Seek(0, SeekOrigin.End);
    }

    public void Append(WalOperation op, string key, ReadOnlySpan<byte> value)
    {
        byte[] keyBytes = Encoding.UTF8.GetBytes(key);
        int payloadLen = 1 + 4 + keyBytes.Length + 4 + value.Length;
        byte[] frame = new byte[4 + 4 + payloadLen];

        BinaryPrimitives.WriteInt32LittleEndian(frame.AsSpan(0, 4), payloadLen);
        Span<byte> payload = frame.AsSpan(8, payloadLen);
        payload[0] = (byte)op;
        BinaryPrimitives.WriteInt32LittleEndian(payload.Slice(1, 4), keyBytes.Length);
        keyBytes.CopyTo(payload.Slice(5, keyBytes.Length));
        int valLenOffset = 5 + keyBytes.Length;
        BinaryPrimitives.WriteInt32LittleEndian(payload.Slice(valLenOffset, 4), value.Length);
        value.CopyTo(payload.Slice(valLenOffset + 4));

        uint crc = Crc32Checksum.Compute(payload);
        BinaryPrimitives.WriteUInt32LittleEndian(frame.AsSpan(4, 4), crc);

        _stream.Write(frame);
        _stream.Flush(flushToDisk: false);
    }

    /// <summary>
    /// Memutar ulang WAL dari awal file. Jika ada torn write atau record rusak di tail,
    /// file dipotong ke offset record valid terakhir.
    /// </summary>
    public List<WalRecord> Recover(bool truncateCorruptTail = true)
    {
        var records = new List<WalRecord>();
        _stream.Seek(0, SeekOrigin.Begin);
        long validOffset = 0;
        byte[] header = new byte[8];

        while (_stream.Position < _stream.Length)
        {
            int hdrRead = ReadExact(_stream, header);
            if (hdrRead < 8)
            {
                break; // torn write pada header
            }

            int payloadLen = BinaryPrimitives.ReadInt32LittleEndian(header.AsSpan(0, 4));
            uint expectedCrc = BinaryPrimitives.ReadUInt32LittleEndian(header.AsSpan(4, 4));
            if (payloadLen <= 0 || payloadLen > 16 * 1024 * 1024)
            {
                break; // panjang tidak valid / korupsi
            }

            byte[] payload = new byte[payloadLen];
            int payRead = ReadExact(_stream, payload);
            if (payRead < payloadLen)
            {
                break; // torn write pada payload
            }

            uint actualCrc = Crc32Checksum.Compute(payload);
            if (actualCrc != expectedCrc)
            {
                break; // checksum mismatch (bit-flip/corruption)
            }

            var op = (WalOperation)payload[0];
            int keyLen = BinaryPrimitives.ReadInt32LittleEndian(payload.AsSpan(1, 4));
            string key = Encoding.UTF8.GetString(payload, 5, keyLen);
            int valLenOffset = 5 + keyLen;
            int valLen = BinaryPrimitives.ReadInt32LittleEndian(payload.AsSpan(valLenOffset, 4));
            byte[] val = payload.AsSpan(valLenOffset + 4, valLen).ToArray();

            records.Add(new WalRecord(op, key, val));
            validOffset = _stream.Position;
        }

        if (truncateCorruptTail && validOffset < _stream.Length)
        {
            _stream.SetLength(validOffset);
            _stream.Flush(flushToDisk: false);
        }
        _stream.Seek(0, SeekOrigin.End);
        return records;
    }

    private static int ReadExact(Stream stream, Span<byte> buffer)
    {
        int total = 0;
        while (total < buffer.Length)
        {
            int n = stream.Read(buffer[total..]);
            if (n == 0) break;
            total += n;
        }
        return total;
    }

    public void Dispose() => _stream.Dispose();
}
